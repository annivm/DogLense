import { useState, useRef } from 'react';
import { useHistory } from 'react-router-dom/cjs/react-router-dom.min';
import { Link } from 'react-router-dom/cjs/react-router-dom.min';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';

import './Upload.css';


const Upload = () => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);
    const history = useHistory();

    const handleImageSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedImage(file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const handleArrowClick = () => {
        fileInputRef.current.click();
    };

    const handlePredict = () => {
        if (!selectedImage) return;

        history.push('/dogs/result', {
            imageUrl: previewUrl,
            imageFile: selectedImage
        });
    }

    return (
        <>
            <div className='upload-cards'>
                <Card className='upload-card'>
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

                <Card className='photo-card'>
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt='Selected Dog Photo'
                        />
                    ) : (
                        <h3> Photo </h3>
                    )}
                </Card>
            </div>
            <div className='upload-button'>
                <Link to='/dogs/result'>
                    <Button onClick={handlePredict} disabled={!selectedImage}>
                        PREDICT
                    </Button>
                </Link>
            </div>
        </>
    )
};

export default Upload;