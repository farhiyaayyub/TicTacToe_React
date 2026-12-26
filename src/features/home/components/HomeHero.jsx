import { TEXT } from "../../../constants/text.js";
import HowToPlay from "./HowToPlay.jsx";

const HomeHero = ({ onHowToPlay }) => {
  return (
    <div className="home-hero">
      <h1 className="home-title">
        <span className="title-x">Tic </span>
        <span>Tac </span>
        <span className="title-o">Toe</span>
      </h1>
      <p className="home-tagline">{TEXT.TAGLINE}</p>
      <div className="home-links">
        <button type="button" className="btn btn-ghost how-to-button" onClick={onHowToPlay}>
          {TEXT.HOW_TO_PLAY}
        </button>
      </div>
      <div className="how-to-panel">
        <h2 className="how-to-title">{TEXT.HOW_TO_PLAY}</h2>
        <HowToPlay />
      </div>
    </div>
  );
};

export default HomeHero;
