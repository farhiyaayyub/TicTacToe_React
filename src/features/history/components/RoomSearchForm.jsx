import { useState } from "react";
import { ROOM_CODE_LENGTH } from "../../../constants/game.js";
import { TEXT } from "../../../constants/text.js";
import { normalizeRoomCode, validateRoomCode } from "../../../utils/roomCode.js";

const RoomSearchForm = ({ onSearch }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setCode(event.target.value.toUpperCase());
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const roomCode = normalizeRoomCode(code);
    const codeError = validateRoomCode(roomCode);
    setError(codeError);
    if (!codeError) {
      onSearch(roomCode);
    }
  };

  return (
    <form className="history-room-form" noValidate onSubmit={handleSubmit}>
      <label className="form-label" htmlFor="history-room">
        {TEXT.HISTORY_ROOM_LABEL}
      </label>
      <div className="input-row">
        <input
          id="history-room"
          className={`key-input${error ? " has-error" : ""}`}
          type="text"
          value={code}
          maxLength={ROOM_CODE_LENGTH}
          size={1}
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="characters"
          placeholder={TEXT.HISTORY_ROOM_PLACEHOLDER}
          aria-invalid={error !== ""}
          aria-describedby="history-room-error"
          onChange={handleChange}
        />
        <button type="submit" className="btn btn-primary">
          {TEXT.HISTORY_SEARCH}
        </button>
      </div>
      <p id="history-room-error" className="form-error" role="alert">
        {error}
      </p>
    </form>
  );
};

export default RoomSearchForm;
