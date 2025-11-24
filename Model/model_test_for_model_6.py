from tensorflow import keras
import cv2
import numpy as np
import pickle
from tensorflow.keras.applications.inception_v3 import preprocess_input
import sys

# 1. Lataa tallennettu malli
model = keras.models.load_model("../Model/dog_breed_model_6.1.h5", compile=False)

# 2. Lataa tallennettu LabelEncoder
with open("../Model/label_encoder.pkl", "rb") as f:
    le = pickle.load(f)

# 3. Ennustamisfunktio
def predict_breed(filepath):
    img = cv2.imread(filepath)
    if img is None:
        raise FileNotFoundError(f"Tiedostoa ei löydy: {filepath}")

    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, (224, 224))
    img = img.astype("float32") / 255.0
    img = np.expand_dims(img, axis=0)  # muoto (1, 128, 128, 3)

    # Lisätty verbose=0 jotta ei tulostaisi ylimääräistä
    preds = model.predict(img, verbose=0)
    breed_index = np.argmax(preds)
    # print(breed_index)
    breed_name = le.inverse_transform([breed_index])[0]  # käytetään LabelEncoderia

    # prob = preds[0][breed_index]
    # top3 = np.argsort(preds[0])[-3:][::-1]
    # print("TOP 3 matches:")
    # for i in top3:
    #     print(le.inverse_transform([i])[0], preds[0][i])

    return breed_name

filepath = sys.argv[1]
print(predict_breed(filepath))

# 4. Testit
# print("Result: " + predict_breed("kuvat/1.jpeg") + ", Actual: Beagle")
# print("Result: " + predict_breed("kuvat/2.jpeg") + ", Actual: German Sheperd")
# print("Result: " + predict_breed("kuvat/3.jpeg") + ", Actual: Golden Retriever")
# print("Result: " + predict_breed("kuvat/4.jpeg") + ", Actual: Siberian Husky")


# for i, breed in enumerate(le.classes_):
#    print(i, breed)
