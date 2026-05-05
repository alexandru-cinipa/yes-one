import { useEffect } from "react";

interface Props {
  onComplete: () => void;
}

export const PreRaceScreen = ({ onComplete }: Props) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") onComplete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[hsl(0_0%_2%)]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(0_0%_8%)_0%,hsl(0_0%_2%)_70%)]" />

      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center text-center px-6 animate-fade-scale-in">
        <div className="font-display text-5xl sm:text-7xl md:text-8xl text-[hsl(var(--dinamo-red))] drop-shadow-[0_0_18px_hsl(var(--dinamo-red)/0.7)] leading-none">
          calca ciorile
        </div>

        <button
          onClick={onComplete}
          className="mt-10 font-tech tracking-widest uppercase text-white px-8 py-3 rounded-full bg-gradient-to-r from-[hsl(var(--dinamo-red))] to-[hsl(var(--dinamo-red-deep))] shadow-[0_8px_24px_-4px_hsl(var(--dinamo-red)/0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-4px_hsl(var(--dinamo-red)/0.8)] transition-all"
        >
          Start
        </button>
      </div>
    </div>
  );
};
