import { useState, useRef } from 'react';
import { useHistory } from 'react-router-dom/cjs/react-router-dom.min';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';

import './Upload.css';


const Upload = () => {

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const history = useHistory();

    // käsittelee kuvan valinnan ja tallentaa sen stateen ja luo esikastelu-URL:in
    const handleImageSelect = (event) => {
        const file = event.target.files[0];

        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);  // base64 string
            };
            reader.readAsDataURL(file);

        }
    };

    // piilottaa input-kentän ja avaa tiedostonvalinta ikkunan
    const handleArrowClick = () => {
        fileInputRef.current.click();
    };

    // käsittelee kuvan lähetyksen backendille
    const handlePredict = async () => {
        if (!selectedImage) return;

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', selectedImage);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const data = await response.json();

            history.push('/dogs/result', {
                imageBase64: previewUrl,
                imageFile: selectedImage,
                prediction: data.prediction
            });
            console.log(previewUrl);


        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Failed to predict dog breed. Please try again.');
        } finally {
            setUploading(false);
        }
    }

    return (
        <>
            <div className='upload-cards'>
                <Card>
                    <h3>Upload a photo of a dog</h3>
                    <input
                        ref={fileInputRef}
                        type='file'
                        accept='image/*'
                        style={{ display: 'none' }}
                        onChange={handleImageSelect}
                    />
                    <div className='arrow' onClick={handleArrowClick}>
                        <div className='arrow-line'></div>
                        <div className='arrow-triangle'></div>
                    </div>
                </Card>
                <Card>
                    {previewUrl ? (
                        <img
                            className='upload-picture'
                            src={previewUrl}
                            alt='Selected Dog Photo'
                        />
                    ) : (
                        <h3> Photo </h3>
                    )}
                </Card>
            </div>
            <div className='upload-button'>
                    <Button onClick={handlePredict} disabled={!selectedImage}>
                          {uploading ? (
                            <>
                            PREDICTING
                            <span className="dot dot1">.</span>
                            <span className="dot dot2">.</span>
                            <span className="dot dot3">.</span>
                            </>
                        ) : (
                            'PREDICT'
                        )}
                    </Button>
            </div>
        </>
    )
};

export default Upload;