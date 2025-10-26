import Card from '../components/Card/Card';

import './Result.css';

const Result = () => {
    return (
        <>
            <div>
                <Card>
                    {/* TODO add a placeholder for the uploaded dog photo */}
                    <span>Photo</span>
                </Card>
                {/* TODO add correct text */}
                <h3>I am --{}% sure this is a(n){} </h3>
            </div>
        </>
    )
};

export default Result;