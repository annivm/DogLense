import Card from "../components/Card/Card";
import Button from "../components/Button/Button";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const Home = () => {
    return (
        <div className="home-container">
            <Card>
                <h2>Welcome to DogLense!</h2>
                <h3>Where you can upload a photo of a dog and we predict its breed</h3>
            </Card>
            <Link to="/dogs/upload">
                <Button>
                    Let's get started!
                </Button>
            </Link>
        </div>
    )
};

export default Home;