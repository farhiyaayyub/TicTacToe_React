import { useEffect, useState } from "react";
import { REPLAY_STEP_MS } from "../../../constants/game.js";

// Plays the moves one at a time. restart() plays them again from an empty board.
const useReplay = (moves) => {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    setStep(0);
    if (moves.length === 0) {
      return undefined;
    }
    const timer = setInterval(() => {
      setStep((current) => Math.min(current + 1, moves.length));
    }, REPLAY_STEP_MS);
    return () => clearInterval(timer);
  }, [moves, run]);

  return { step, restart: () => setRun((current) => current + 1) };
};

export default useReplay;
