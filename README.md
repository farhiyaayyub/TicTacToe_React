# Tic Tac Toe (React)

Two-player online Tic Tac Toe, converted from the vanilla JavaScript version to **React 19 + Vite**. it creates and joins rooms, saves
every move with `POST /games/save` and reads the game history.

## Run it

1. Start the Spring Boot web service on port 8081
   (`http://localhost:8081/api/v1/health` returns `{"msg":"OK"}`).
2. Create your `.env` from the example and install the packages:

   ```bash
   cp .env.example .env
   npm install
   npm run dev
   ```

3. Open the address Vite prints (usually `http://localhost:5173`) in **two windows** to play
   against yourself, or on two computers.

`npm run build` makes the production files in `dist/` (not committed). `npm run preview` serves them.

### Environment variables

| Variable | Example | Meaning |
|----------|---------|---------|
| `VITE_API_BASE_URL` | `/api/v1` | Base path the browser uses for the web service |
| `VITE_API_PROXY_TARGET` | `http://localhost:8081` | Where the Vite server forwards `/api` |

`.env` is ignored by git. Only `.env.example` is committed. The Vite dev server proxies `/api` to the
web service, so the browser only sees one origin and no CORS change is needed on the web service.

## Web service calls

| When | Call |
|------|------|
| Create a room | `POST /rooms` (you are Player 1, X; the web service makes the room code) |
| Join a room | `POST /rooms/{roomcode}/join` (you are Player 2, O) |
| Watch a room | `GET /rooms/{roomcode}` then `GET /games/{gameid}/board` |
| Lobby | `GET /rooms/{roomcode}` every second until Player 2 is in |
| After every move | `POST /games/save` with `gameid`, `playerid`, `playerName`, `symbol`, `location`, `datesave` |
| During the game | `GET /games/{gameid}/board` every second to see the opponent's move |
| History | `GET /players/{playerid}/games?page=&limit=5` (Player 1 and Player 2 tabs) |
| History, search | `GET /rooms/{roomcode}` |
| History, View | `GET /games/{gameid}`, shown in ascending `datesave` order with a replay |

Every error from the web service (`400`, `404`, `409`, `500`) is shown in the UI with its `msg` and
reason, for example *"Record could not be saved. The cell is already taken."* When the web service
cannot be reached, the app says so.

## Changes from the vanilla version

The vanilla version kept the two players in sync with Payara servlets. The React version uses the
Spring Boot web service instead, so a few things work differently:

- The room code is made by the web service (no typing your own code or *Generate*).
- The web service has one game per room. **Play again** makes a new room for the next round and keeps
  the score. The opponent presses **Join new room** and types the new code.
- **Restart** mid-round is not available, and the opponent is not told when you leave.

## Project structure

```
src/
├── main.jsx                 renders <App /> in StrictMode
├── App.jsx                  shared state (home tab, history, leave modal, toast); shows one screen
├── config.js                settings from .env
├── api/
│   ├── client.js            fetch, JSON and error messages
│   ├── roomsApi.js          POST /rooms, POST /rooms/{code}/join, GET /rooms/{code}
│   ├── gamesApi.js          POST /games/save, GET /games/{id}/board, GET /games/{id}
│   └── playersApi.js        GET /players/{id}/games
├── components/              shared: Board, Mark, PlayerCard, Scoreboard, Modal, Toast
├── features/
│   ├── home/                HomeScreen + HomeHero, RoomForm, HowToPlay, HowToPlayModal
│   ├── lobby/               LobbyScreen
│   ├── game/                GameScreen + TopBar, TurnBanner, GameActions, ResultModal, LeaveModal
│   │   ├── hooks/useGame.js rooms, polling, saving moves
│   │   ├── gameState.js     plain functions that return the next game state
│   │   └── gameView.js      text and scores shown on the game screen
│   └── history/             HistoryScreen + GamesTable, MovesTable, ReplayBoard, RoomSearchForm, PlayerTabs
│       └── hooks/           usePlayerGames, useGameMoves, useReplay
├── constants/               game values and all UI text
├── utils/                   game rules, dates, room codes, local storage, polling
├── styles/                  the chalkboard CSS from the vanilla version
└── assets/                  font and background image
```

Like the layers of the Spring Boot web service: `api/` is the only place that calls the web service,
hooks hold the state and logic, and components only show data and call the handlers they get as props.

Function components and the `useState` and `useEffect` hooks only. One component per file.
