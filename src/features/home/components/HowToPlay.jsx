import { HOW_TO_PLAY_STEPS } from "../../../constants/text.js";

const HowToPlay = () => {
  return (
    <ol className="how-to-list">
      {HOW_TO_PLAY_STEPS.map((step, index) => (
        <li key={step.title} className="how-to-step">
          <span className="how-to-number" aria-hidden="true">
            {index + 1}
          </span>
          <div className="how-to-body">
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
};

export default HowToPlay;
