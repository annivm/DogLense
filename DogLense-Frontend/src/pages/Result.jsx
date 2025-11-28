import { useLocation, useHistory } from 'react-router-dom/cjs/react-router-dom.min';
import { useEffect } from 'react';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import './Result.css';

const Result = () => {
    const location = useLocation();
    const history = useHistory();
    const imageUrl = location.state?.imageBase64;
    const prediction = location.state?.prediction;

    // poistaa alaviivan, muuttaa ensimmäisen kirjaimen isoksi ja lisää oikean artikkelin
    const formatBreed = (breed) => {
        if (!breed) return '';
        const formatted = breed
            .replace(/_/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());
        const article = /^[aeiou]/i.test(formatted) ? 'an' : 'a';
        return `${article} ${formatted}`;
    };

    // jos kuvaa tai ennustetta ei ole, ohjataan takaisin upload-sivulle
    useEffect(() => {
        if (!imageUrl || !prediction) {
            history.push('/dogs/upload');
        }
    }, [imageUrl, prediction, history]);

    return (
        <>
        <div className='result-container'>
            <Card>
                <img
                    className='result-picture'
                    src={imageUrl}
                    alt="Your dog"
                />
            </Card>
        </div>
            <h3 className='prediction-text'>I think this is {formatBreed(prediction)}!</h3>
            <Button onClick={() => history.push('/dogs/upload')}>
                Predict Another
            </Button>
            </>
    );
};

export default Result;