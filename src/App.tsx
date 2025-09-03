import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

function App() {
  const circumference = 2 * Math.PI * 150;

  const total = 30;
  const progress = useMotionValue(0);

  const seconds = useTransform(progress, (p) =>
    Math.max(0, total - (p / circumference) * total)
  );
  const [time, setTime] = useState(total);
  const [running, setRunning] = useState(false);
  const [animation, setAnimation] = useState<ReturnType<typeof animate> | null>(
    null
  );

  const MMSS = () => {
    const minutes: string = Math.floor(time / 60)
      .toString()
      .padStart(2, "0");
    const seconds: string = (time % 60).toFixed(2).toString().padStart(5, "0");
    return minutes + ":" + seconds;
  };

  useEffect(() => {
    const unsubscribe = seconds.on("change", (s) =>
      setTime(parseFloat(s.toString()))
    );
    return unsubscribe;
  }, [seconds]);

  const handleStart = () => {
    setRunning(true);

    const current = progress.get();
    const remainingCircle = circumference - current;
    const remainingTime = (remainingCircle / circumference) * total;

    const animationControls = {
      duration: remainingTime,
      easing: "linear",
      onComplete: () => setRunning(false),
    };

    setAnimation(animate(progress, circumference, animationControls));
  };

  const handleStop = () => {
    setRunning(false);
    if (animation) {
      animation.stop();
    }
  };

  const generateButtons = () => {
    const classes = "p-4 px-20 rounded-full cursor-pointer select-none";
    if (time <= 0) return <button className="bg-zinc-700 p"></button>;

    if (running) {
      return (
        <>
          <button
            className={`${classes} bg-rose-700 hover:bg-rose-600 focus:bg-rose-600`}
            onClick={handleStop}
          >
            Stop
          </button>
        </>
      );
    }

    return (
      <button
        className={`${classes} bg-zinc-700 hover:bg-zinc-600 focus:bg-zinc-600`}
        onClick={handleStart}
      >
        Start
      </button>
    );
  };

  return (
    <>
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
              r={150}
              fill="none"
              strokeWidth={8}
              stroke="oklch(30% 0 0 / 0.4)"
              strokeLinecap="round"
              strokeDashoffset="2"
            ></circle>
            <motion.circle
              cx={175}
              cy={175}
              r={150}
              fill="none"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference} `}
              stroke="oklch(0.6982 0.2294 40)"
              style={{ strokeDashoffset: progress }}
            ></motion.circle>
          </svg>
        </div>

        <div className="flex flex-col justify-center items-center">
          <div className="w-[60vh] text-center">{generateButtons()}</div>
        </div>
      </div>
    </>
  );
}

export default App;
