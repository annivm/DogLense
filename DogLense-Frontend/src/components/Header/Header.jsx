import { Link } from "react-router-dom/cjs/react-router-dom.min";
import dogIcon from "../../../public/dog.svg";

import './Header.css';

const Header = () => {
    return (
        <div className="header-container">
            <div className="line"></div>
            <Link to="/">
                <div className="header-text">
                        <h1>D</h1>
                        <img className="dog-icon" src={dogIcon} alt="DogIcon" />
                        <h1>gLense</h1>
                </div>
            </Link>
            <div className="line"></div>
        </div>
    )
}

export default Header;