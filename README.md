# Tic Tac Toe (React)

Two-player online Tic Tac Toe, converted from the vanilla JavaScript version to **React 19 + Vite**.
Like the vanilla version, it talks to two servers:

- the **Payara game servlets** (`createGame`, `move`, `reset`, `check`, `board`) keep the two players
  in sync, and
- the **Tic Tac Toe web service** saves every move (`POST /games/save`) and shows the game history.

## Run it

1. Start Payara 5 with the `tictactoe` app (the game servlets) on port 8080:
   `http://localhost:8080/tictactoe/tictactoeserver/check?key=TEST1234` answers `false`.
2. Start the Tic Tac Toe web service on port 8081 (the Java 8 one on Payara or the Spring Boot one):
   `http://localhost:8081/api/v1/health` answers `{"msg":"OK"}`.
3. Create your `.env` from the example, install the packages and start Vite:

   ```bash
   cp .env.example .env
   npm install
   npm run dev
   ```

4. Open the address Vite prints (usually `http://localhost:5173`) in **two windows or two browsers**.

`npm run build` makes the production files in `dist/` (not committed). `npm run preview` serves them.

### Environment variables

| Variable | Example | Meaning |
|----------|---------|---------|
| `VITE_API_BASE_URL` | `/api/v1` | Base path of the web service, as the browser calls it |
| `VITE_API_PROXY_TARGET` | `http://localhost:8081` | Where Vite forwards `/api` |
| `VITE_SERVLET_BASE_URL` | `/tictactoe/tictactoeserver` | Base path of the game servlets |
| `VITE_SERVLET_PROXY_TARGET` | `http://localhost:8080` | Where Vite forwards `/tictactoe` |

`.env.example` lists the variables without values. Fill them in your `.env` with the examples above.
An empty value uses the example as the default. `.env` is ignored by git. The Vite dev server proxies
both paths, so the browser only sees one origin and neither server needs a CORS change.

## How to play

1. **Create**: type your own room code (8 characters, 0-9 and A-F) or press *Generate*. You are
   Player 1 (X). A code that was already used for a saved game is refused.
2. **Share**: your friend presses *Join* and types the code (Player 2, O).
3. **Lobby**: the game starts once both players are in.
4. **Play**: take turns. Three in a row wins. A full board is a draw.
5. **Next**: *Play again* starts the next round in the same room and the scores add up. *Restart*
   clears the board mid-round. *Leave* (or closing the tab) ends the game and the opponent sees
   *Opponent left*.
6. **Watch**: anyone can press *Watch* and type the code to see the game live.
7. **History**: your games (newest first, 5 per page), search by room code, and *View* to see the
   moves in ascending `datesave` order with a replay.

## Web service calls

| When | Call |
|------|------|
| After every move | `POST /games/save` with `gameid`, `playerid`, `playerName`, `symbol`, `location`, `datesave` |
| History, your games | `GET /players/{playerid}/games` for Player 1 and Player 2 of this browser |
| History, View | `GET /games/{gameid}`, moves in ascending `datesave` order |
| History, search | `GET /games/{gameid}` for round 1, 2, 3 ... of the room |
| Create a room | `GET /games/{gameid}` to refuse a code that already has saved moves |

The `gameid` is a UUID version 5 made from the room code and round, so both players save to the
same game. Every error (`400`, `404`, `500`) shows the message from the web service in the UI.

## React concepts applied

| Concept | Where it is used |
|---------|------------------|
| Function components | Every screen and part of the UI, such as `Board`, `PlayerCard` and `HistoryScreen` |
| Props | `GameScreen` passes the cells and click handlers down to `Board`, which renders each `Mark` |
| State (`useState`) | The game in `useGame`, the form input in `RoomForm`, the page and selected game in `HistoryScreen` |
| Effects (`useEffect`) | Polling and timers in `useGame`, loading history in `useMyGames` and `useGameMoves`, the replay in `useReplay` |
| Effect cleanup | Timers are cleared, listeners are removed and late history responses are ignored |
| Custom hooks | `useGame`, `useMyGames`, `useGameMoves`, `useReplay`, `useRoomSearch`, built only from `useState` and `useEffect` |
| Immutable updates | `gameState.js` returns a new game object instead of changing the current one |
| Conditional rendering | `App` chooses the screen and pop-up from the game phase |
| Lists and keys | Games are keyed by `gameid` and moves by board `location` plus their order in the list; the nine fixed cells are keyed by index |
| Lifting state up | The home tab and history view are kept in `App`; `Board` only shows what it is given |
| Event handlers | A move is saved from the click handler, not from an effect |

The web service uses the plural paths `/games` and `/players`, the same as the vanilla version of
this app.

## Project structure

```
src/
├── main.jsx                 renders <App /> in StrictMode
├── App.jsx                  shared state (home tab, history, confirm boxes, toast); shows one screen
├── config.js                settings from .env
├── api/
│   ├── client.js            fetch, JSON and error messages for the web service
│   ├── gamesApi.js          POST /games/save, GET /games/{id}
│   ├── playersApi.js        GET /players/{id}/games
│   └── servletApi.js        the Payara game servlets
├── components/              shared: Board, Mark, PlayerCard, Scoreboard, Modal, Toast
├── features/
│   ├── home/                HomeScreen + HomeHero, RoomForm, HowToPlay, HowToPlayModal
│   ├── lobby/               LobbyScreen
│   ├── game/                GameScreen + TopBar, TurnBanner, GameActions and the modals
│   │   ├── hooks/useGame.js the game: rooms, moves, play again, restart, leave
│   │   ├── gameSync.js      one poll of the servlets (what changed)
│   │   ├── gameState.js     plain functions that return the next game state
│   │   ├── gameView.js      text and scores shown on the game screen
│   │   └── moveRecorder.js  saves each move to the web service
│   └── history/             HistoryScreen + GamesTable, MovesTable, ReplayBoard, RoomSearchForm
│       └── hooks/           useMyGames, useGameMoves, useReplay, useRoomSearch
├── constants/               game values and all UI text
├── utils/                   game rules, room keys, game ids, dates, local storage, polling
├── styles/                  the CSS of the vanilla version
└── assets/                  font and background image
```

`api/` is the only place that calls a server, hooks hold the state and logic, and components only
show data and call the handlers they get as props. Function components and the `useState` and
`useEffect` hooks only. One component per file.
