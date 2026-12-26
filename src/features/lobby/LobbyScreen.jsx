import PlayerCard from "../../components/PlayerCard.jsx";
import { MARKS } from "../../constants/game.js";
import { TEXT } from "../../constants/text.js";
import { getPlayerName } from "../../utils/players.js";

function getSlot(mark, myMark, isReady) {
  const you = mark === myMark ? ` (${TEXT.YOU})` : "";
  return {
    name: `${getPlayerName(mark)}${you}`,
    detail: isReady ? TEXT.LOBBY_JOINED : TEXT.LOBBY_WAITING,
    isReady,
  };
}

const LobbyScreen = ({ roomCode, myMark, lobbyReady, onCopy, onCancel }) => {
  const isGuestIn = lobbyReady || myMark === MARKS.O;

  return (
    <section id="lobby-screen" className="screen lobby-screen">
      <div className={`lobby-card${lobbyReady ? " is-ready" : ""}`}>
        <h2 className="lobby-title">{TEXT.LOBBY_TITLE}</h2>
        {myMark === MARKS.X && <p className="lobby-share">{TEXT.LOBBY_SHARE}</p>}

        <div className="room-code-row">
          <strong className="room-code">{roomCode}</strong>
          <button type="button" className="btn btn-secondary btn-small" onClick={() => onCopy(roomCode)}>
            {TEXT.COPY}
          </button>
        </div>

        <div className="lobby-players">
          <PlayerCard mark={MARKS.X} {...getSlot(MARKS.X, myMark, true)} />
          <span className="lobby-versus">{TEXT.VERSUS}</span>
          <PlayerCard mark={MARKS.O} {...getSlot(MARKS.O, myMark, isGuestIn)} />
        </div>

        <div className="lobby-status" aria-live="polite">
          {!lobbyReady && <span className="spinner spinner-small" aria-hidden="true" />}
          <p>{lobbyReady ? TEXT.LOBBY_READY : TEXT.LOBBY_HINT}</p>
        </div>

        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {TEXT.LOBBY_CANCEL}
        </button>
      </div>
    </section>
  );
};

export default LobbyScreen;
