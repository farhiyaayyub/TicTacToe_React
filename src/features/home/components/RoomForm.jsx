import { useState } from "react";
import { HOME_MODES, ROOM_CODE_LENGTH } from "../../../constants/game.js";
import { FORM_TEXT, ROOM_CODE_LABEL, ROOM_CODE_PLACEHOLDER, TAB_LABELS, TEXT } from "../../../constants/text.js";
import { generateRoomCode, normalizeRoomCode, validateRoomCode } from "../../../utils/roomKey.js";
import HistoryIcon from "./HistoryIcon.jsx";

const RoomForm = ({ mode, onModeChange, onSubmit, onHistory }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const text = FORM_TEXT[mode];

  const changeMode = (nextMode) => {
    setCode("");
    setError("");
    onModeChange(nextMode);
  };

  const handleCodeChange = (event) => {
    setCode(event.target.value.toUpperCase());
    setError("");
  };

  const handleGenerate = () => {
    setCode(generateRoomCode());
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const roomCode = normalizeRoomCode(code);
    const codeError = validateRoomCode(roomCode);
    if (codeError) {
      setError(codeError);
      return;
    }
    setIsBusy(true);
    try {
      await onSubmit(mode, roomCode);
    } catch (submitError) {
      setError(submitError.message);
      setIsBusy(false);
    }
  };

  return (
    <div className="home-card" data-mode={mode}>
      <div className="tabs" role="tablist">
        {HOME_MODES.map((tabMode) => (
          <button
            key={tabMode}
            type="button"
            role="tab"
            className={`tab${tabMode === mode ? " is-selected" : ""}`}
            aria-selected={tabMode === mode}
            onClick={() => changeMode(tabMode)}
          >
            {TAB_LABELS[tabMode]}
          </button>
        ))}
      </div>

      <form className="key-form" noValidate onSubmit={handleSubmit}>
        <h2 className="form-title">{text.title}</h2>
        <p className="form-description">{text.description}</p>
        <label className="form-label" htmlFor="room-code-input">
          {ROOM_CODE_LABEL}
        </label>
        <div className="input-row">
          <input
            id="room-code-input"
            className={`key-input${error ? " has-error" : ""}`}
            type="text"
            value={code}
            maxLength={ROOM_CODE_LENGTH}
            size={1}
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            placeholder={ROOM_CODE_PLACEHOLDER}
            aria-invalid={error !== ""}
            aria-describedby="room-code-error"
            onChange={handleCodeChange}
          />
          {text.allowGenerate && (
            <button type="button" className="btn btn-secondary" onClick={handleGenerate}>
              {text.generate}
            </button>
          )}
        </div>
        <p id="room-code-error" className="form-error" role="alert">
          {error}
        </p>
        <button type="submit" className="btn btn-primary btn-block" disabled={isBusy}>
          {isBusy ? TEXT.LOADING : text.submit}
        </button>
      </form>

      <button type="button" className="btn btn-amber btn-block history-button" onClick={onHistory}>
        <HistoryIcon />
        {TEXT.HISTORY}
      </button>
    </div>
  );
};

export default RoomForm;
