import { useEffect, useState } from "react";
import { TOAST_MS } from "../constants/game.js";

// toast is { id, message, type }. A new id shows the message again, then it hides by itself.
const Toast = ({ toast }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    setIsVisible(true);
    const timer = setTimeout(() => setIsVisible(false), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const className = ["toast", isVisible && "is-visible", toast?.type === "error" && "is-error"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} role="status" aria-live="polite">
      <span>{toast?.message}</span>
    </div>
  );
};

export default Toast;
