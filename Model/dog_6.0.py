import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import pickle

from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split

import cv2
import tensorflow as tf
from tensorflow import keras
from keras import layers
from functools import partial

import warnings
warnings.filterwarnings('ignore')
AUTO = tf.data.experimental.AUTOTUNE

from zipfile import ZipFile
data_path = 'dog-breed-identification.zip'

with ZipFile(data_path, 'r') as zip:
    zip.extractall()
    print('The data set has been extracted.')
    
df = pd.read_csv('labels.csv')
print(f"Dataset shape: {df.shape}")
print(f"Number of breeds: {df['breed'].nunique()}")

df['filepath'] = 'train/' + df['id'] + '.jpg'

le = LabelEncoder()
df['breed'] = le.fit_transform(df['breed'])

features = df['filepath']
target = df['breed']

X_train, X_val, Y_train, Y_val = train_test_split(features, target,
                                      test_size=0.15,
                                      random_state=10)

print(f"Training samples: {len(X_train)}, Validation samples: {len(X_val)}")

# Augmentation - FIXED to work correctly with normalized images
import albumentations as A

transforms_train = A.Compose([
    A.HorizontalFlip(p=0.5),
    A.VerticalFlip(p=0.1),
    A.Rotate(limit=20, p=0.5),
    A.RandomBrightnessContrast(brightness_limit=0.2, contrast_limit=0.2, p=0.5),
    A.CoarseDropout(max_holes=8, max_height=12, max_width=12, p=0.3)
])

def aug_fn(img):
    # Convert to uint8 for albumentations, then back to float32
    img_uint8 = (img * 255).astype(np.uint8)
    aug_data = transforms_train(image=img_uint8)
    aug_img = aug_data['image'].astype(np.float32) / 255.0
    return aug_img

@tf.function
def process_data(img, label):
    aug_img = tf.numpy_function(aug_fn, [img], Tout=tf.float32)
    aug_img.set_shape([128, 128, 3])
    # Versio: Return augmented image, not original!
    return aug_img, label

def decode_image(filepath, label=None):
    img = tf.io.read_file(filepath)
    img = tf.image.decode_jpeg(img)
    img = tf.image.resize(img, [128, 128])
    img = tf.cast(img, tf.float32) / 255.0

    if label is None:
        return img

    return img, tf.one_hot(indices=label, depth=120, dtype=tf.float32)

# Create datasets
train_ds = (
    tf.data.Dataset
    .from_tensor_slices((X_train, Y_train))
    .map(decode_image, num_parallel_calls=AUTO)
    .map(partial(process_data), num_parallel_calls=AUTO)
    # Version: sekoitetaan datasetti joka kierrokselle
    .shuffle(1000)
    .batch(32)
    #Versio: parantaa suoritusta
    .prefetch(AUTO)
)

val_ds = (
    tf.data.Dataset
    .from_tensor_slices((X_val, Y_val))
    .map(decode_image, num_parallel_calls=AUTO)
    .batch(32)
    .prefetch(AUTO)
)

# Model with InceptionV3
from tensorflow.keras.applications.inception_v3 import InceptionV3

pre_trained_model = InceptionV3(
    input_shape=(128, 128, 3),
    weights='imagenet',
    include_top=False
)

# Freeze all layers initially
for layer in pre_trained_model.layers:
    layer.trainable = False

last_layer = pre_trained_model.get_layer('mixed7')
print(f'\nLast layer output shape: {last_layer.output.shape}')
last_output = last_layer.output

# Improved architecture with GlobalAveragePooling
    # Versio: tämä ennen: x = layers.Flatten()(last_output) <-pinnallisempi neuroverkko
x = layers.GlobalAveragePooling2D()(last_output)
x = layers.Dense(512, activation='relu')(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.5)(x)
x = layers.Dense(256, activation='relu')(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.4)(x)
output = layers.Dense(120, activation='softmax')(x)

model = keras.Model(pre_trained_model.input, output)

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=0.001),
    # Versio: Remove from_logits=True (it was contradicting softmax)
    loss='categorical_crossentropy',
    metrics=['accuracy', 
             tf.keras.metrics.TopKCategoricalAccuracy(k=5, name='top5_acc')]
)

print(f"\nModel compiled. Starting training...")

from keras.callbacks import EarlyStopping, ReduceLROnPlateau

# better callback-function for early stopping
class ConfidenceCallback(tf.keras.callbacks.Callback):
    """Monitor average prediction confidence during training"""
    def __init__(self, val_data):
        super().__init__()
        self.val_data = val_data
    
    def on_epoch_end(self, epoch, logs=None):
        # Sample some validation predictions
        sample_imgs, sample_labels = next(iter(self.val_data.take(1)))
        preds = self.model.predict(sample_imgs, verbose=0)
        avg_conf = np.mean(np.max(preds, axis=1))
        print(f"  → Avg confidence on sample: {avg_conf:.3f}")

es = EarlyStopping(patience=6,
                   monitor='val_accuracy',
                   restore_best_weights=True,
                   mode='max',
                   verbose=1)

lr = ReduceLROnPlateau(monitor='val_loss',
                       patience=3,
                       factor=0.5,
                       verbose=1,
                       min_lr=1e-7)

print("\n" + "="*60)
print("TRAINING PHASE 1: Transfer Learning (frozen base)")
print("="*60)

history1 = model.fit(train_ds,
                     validation_data=val_ds,
                     epochs=15,
                     verbose=1,
                     callbacks=[es, lr, ConfidenceCallback(val_ds)])

# Phase 2: Fine-tuning - unfreeze some layers
print("\n" + "="*60)
print("TRAINING PHASE 2: Fine-tuning (unfrozen top layers)")
print("="*60)

# Unfreeze the last 30 layers
for layer in pre_trained_model.layers[-30:]:
    layer.trainable = True

# Recompile with lower learning rate
model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=0.0001),  # Lower LR
    loss='categorical_crossentropy',
    metrics=['accuracy', 
             tf.keras.metrics.TopKCategoricalAccuracy(k=5, name='top5_acc')]
)

es2 = EarlyStopping(patience=6,
                    monitor='val_accuracy',
                    restore_best_weights=True,
                    mode='max',
                    verbose=1)

lr2 = ReduceLROnPlateau(monitor='val_loss',
                        patience=2,
                        factor=0.5,
                        verbose=1,
                        min_lr=1e-8)

history2 = model.fit(train_ds,
                     validation_data=val_ds,
                     epochs=15,
                     verbose=1,
                     callbacks=[es2, lr2, ConfidenceCallback(val_ds)])

# Combine histories
history_combined = {
    'loss': history1.history['loss'] + history2.history['loss'],
    'val_loss': history1.history['val_loss'] + history2.history['val_loss'],
    'accuracy': history1.history['accuracy'] + history2.history['accuracy'],
    'val_accuracy': history1.history['val_accuracy'] + history2.history['val_accuracy'],
    'top5_acc': history1.history['top5_acc'] + history2.history['top5_acc'],
    'val_top5_acc': history1.history['val_top5_acc'] + history2.history['val_top5_acc']
}

# Plot results
history_df = pd.DataFrame(history_combined)

fig, axes = plt.subplots(1, 3, figsize=(18, 5))

axes[0].plot(history_df['loss'], label='Training Loss')
axes[0].plot(history_df['val_loss'], label='Validation Loss')
axes[0].axvline(x=len(history1.history['loss']), color='r', linestyle='--', 
                label='Fine-tuning starts', alpha=0.5)
axes[0].set_xlabel('Epoch')
axes[0].set_ylabel('Loss')
axes[0].legend()
axes[0].set_title('Loss Over Time')

axes[1].plot(history_df['accuracy'], label='Training Accuracy')
axes[1].plot(history_df['val_accuracy'], label='Validation Accuracy')
axes[1].axvline(x=len(history1.history['loss']), color='r', linestyle='--', 
                label='Fine-tuning starts', alpha=0.5)
axes[1].set_xlabel('Epoch')
axes[1].set_ylabel('Accuracy')
axes[1].legend()
axes[1].set_title('Accuracy Over Time')

axes[2].plot(history_df['top5_acc'], label='Training Top-5')
axes[2].plot(history_df['val_top5_acc'], label='Validation Top-5')
axes[2].axvline(x=len(history1.history['loss']), color='r', linestyle='--', 
                label='Fine-tuning starts', alpha=0.5)
axes[2].set_xlabel('Epoch')
axes[2].set_ylabel('Top-5 Accuracy')
axes[2].legend()
axes[2].set_title('Top-5 Accuracy Over Time')

plt.tight_layout()
plt.show()

# Calculate confidence on validation set
print("\n" + "="*60)
print("CALCULATING VALIDATION CONFIDENCE")
print("="*60)

all_confidences = []
correct_preds = 0
total_preds = 0

for imgs, labels in val_ds:
    preds = model.predict(imgs, verbose=0)
    max_confidences = np.max(preds, axis=1)
    all_confidences.extend(max_confidences)
    
    pred_classes = np.argmax(preds, axis=1)
    true_classes = np.argmax(labels.numpy(), axis=1)
    correct_preds += np.sum(pred_classes == true_classes)
    total_preds += len(pred_classes)

val_accuracy = correct_preds / total_preds
avg_confidence = np.mean(all_confidences)

print(f"Validation Accuracy: {val_accuracy:.2%}")
print(f"Average Confidence: {avg_confidence:.2%}")
print(f"Top-5 Accuracy: {history_df['val_top5_acc'].iloc[-1]:.2%}")

# Save model
model.save("dog_breed_model.h5")
with open("label_encoder.pkl", "wb") as f:
    pickle.dump(le, f)

print("\n" + "="*60)
print(f"✅ MODEL SAVED!")
print(f"Expected test set confidence: ~{avg_confidence:.1%}")
print("="*60)