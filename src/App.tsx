import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue } from "motion/react";

function App() {
  const RADIUS = 150;
  const CIRC = 2 * Math.PI * RADIUS;
  const TOTAL = 30; // seconds
  const TOTAL_MS = TOTAL * 1000;

  const progress = useMotionValue(0);

  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(TOTAL);

  const endAtRef = useRef<number | null>(null);
  const remainingMsRef = useRef<number>(TOTAL_MS);

  const MMSS = () => {
    const t = Math.max(0, timeLeft);
    const minutes = Math.floor(t / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (t % 60).toFixed(2).toString().padStart(5, "0");
    return `${minutes}:${seconds}`;
  };

  useAnimationFrame(() => {
    if (!running || endAtRef.current == null) return;

    const now = performance.now();
    const remaining = Math.max(0, endAtRef.current - now);

    remainingMsRef.current = remaining;

    setTimeLeft(remaining / 1000);

    const fractionDone = 1 - remaining / TOTAL_MS;
    progress.set(fractionDone * CIRC);

    if (remaining <= 0) {
      setRunning(false);
      endAtRef.current = null;
      progress.set(CIRC);
    }
  });

  const handleStart = () => {
    if (running) return;
    const remaining = remainingMsRef.current;
    endAtRef.current = performance.now() + remaining;
    setRunning(true);
  };

  const handlePause = () => {
    if (!running) return;

    if (endAtRef.current != null) {
      remainingMsRef.current = Math.max(
        0,
        endAtRef.current - performance.now()
      );
      endAtRef.current = null;
    }
    setRunning(false);
  };

  const handleReset = () => {
    setRunning(false);
    endAtRef.current = null;
    remainingMsRef.current = TOTAL_MS;
    setTimeLeft(TOTAL);
    progress.set(0);
  };

  useEffect(() => {
    // Ensure deterministic initial state
    remainingMsRef.current = TOTAL_MS;
    progress.set(0);
  }, []);

  const ButtonBar = () => {
    const classes = "p-4 px-20 rounded-full cursor-pointer select-none";
    if (timeLeft <= 0)
      return (
        <button className={`${classes} bg-zinc-700`} onClick={handleReset}>
          Reset
        </button>
      );

    return running ? (
      <div className="flex gap-3 justify-center">
        <button
          className={`${classes} bg-rose-700 hover:bg-rose-600 focus:bg-rose-600`}
          onClick={handlePause}
        >
          Pause
        </button>
        <button
          className={`${classes} bg-zinc-700 hover:bg-zinc-600 focus:bg-zinc-600`}
          onClick={handleReset}
        >
          Reset
        </button>
      </div>
    ) : (
      <div className="flex gap-3 justify-center">
        <button
          className={`${classes} bg-zinc-700 hover:bg-zinc-600 focus:bg-zinc-600`}
          onClick={handleStart}
        >
          Start
        </button>
        <button
          className={`${classes} bg-zinc-700 hover:bg-zinc-600 focus:bg-zinc-600`}
          onClick={handleReset}
        >
          Reset
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="relative flex items-center justify-center py-20">
        <div className="absolute text-4xl font-light">{MMSS()}</div>
        <svg
          width={350}
          viewBox="0 0 350 350"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx={175}
            cy={175}
            r={RADIUS}
            fill="none"
            strokeWidth={8}
            stroke="oklch(30% 0 0 / 0.4)"
            strokeLinecap="round"
            strokeDashoffset="2"
          />
          <motion.circle
            cx={175}
            cy={175}
            r={RADIUS}
            fill="none"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={`${CIRC} ${CIRC}`}
            stroke="oklch(0.6982 0.2294 40)"
            // We only ever set this via progress.set(...) from RAF
            style={{ strokeDashoffset: progress }}
          />
        </svg>
      </div>

      <div className="flex flex-col justify-center items-center">
        <div className="w-[60vh] text-center">
          <ButtonBar />
        </div>
      </div>
    </div>
  );
}

export default App;
