import { Link } from 'react-router-dom/cjs/react-router-dom.min';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';

import './Upload.css';

const Upload = () => {
    return (
        <>
            <div className='upload-cards'>

                <Card className='upload-card'>
                    <h3>Upload a photo of a dog</h3>
                    <div className='arrow'>
                        <div className='arrow-line'></div>
                        <div className='arrow-triangle'></div>
                    </div>
                </Card>

                <Card className='photo-card'>
                    {/* TODO add a placeholder for the uploaded dog photo */}
                    <span>Photo</span>

                </Card>
            </div>
            <div className='upload-button'>
                <Link to='/dogs/result'>
                    <Button>
                        PREDICT
                    </Button>
                </Link>
            </div>
        </>
    )
};

export default Upload;