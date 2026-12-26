const TurnBanner = ({ title, hint, tone }) => {
  return (
    <div className={`turn-banner tone-${tone}`} aria-live="polite">
      <p className="turn-title">{title}</p>
      <p className="turn-hint">{hint}</p>
    </div>
  );
};

export default TurnBanner;
