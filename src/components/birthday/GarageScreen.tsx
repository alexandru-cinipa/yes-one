import { useEffect, useRef, useState } from "react";
import mercedesImg from "@/assets/mercedes.png";

interface Props {
  onComplete: () => void;
  resetKey: number;
}

export const GarageScreen = ({ onComplete, resetKey }: Props) => {
  const [started, setStarted] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [neonOn, setNeonOn] = useState(false);
  const [keyHidden, setKeyHidden] = useState(false);
  const [doorUp, setDoorUp] = useState(false);

  useEffect(() => {
    setStarted(false);
    setLightsOn(false);
    setNeonOn(false);
    setKeyHidden(false);
    setDoorUp(false);
  }, [resetKey]);

  const playEngineSound = () => {
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(60, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 1.2);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 3);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.2);
      gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 3);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 3);
    } catch {}
  };

  const handleStart = () => {
    if (started) return;
    setStarted(true);
    setLightsOn(true);
    playEngineSound();
    setTimeout(() => setNeonOn(true), 800);
    setTimeout(() => setKeyHidden(true), 1200);
    setTimeout(() => setDoorUp(true), 2000);
    setTimeout(() => onComplete(), 4000);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[hsl(0_0%_2%)]">
      {/* Ambient garage lighting */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(0_0%_8%)_0%,hsl(0_0%_2%)_70%)]" />

      {/* Neon DINAMO sign */}
      <div className="absolute left-1/2 top-[10%] -translate-x-1/2 text-center">
        <div
          className={`font-display text-5xl sm:text-7xl md:text-8xl tracking-widest transition-opacity duration-300 ${
            neonOn ? "opacity-100 neon-red animate-neon-flicker" : "opacity-10 text-[hsl(0_30%_15%)]"
          }`}
        >
          DINAMO
        </div>
        <div className={`font-tech text-xs sm:text-sm tracking-[0.5em] mt-2 ${neonOn ? "text-[hsl(var(--dinamo-red-soft))]" : "text-[hsl(0_0%_15%)]"} transition-colors`}>
          1948 — BUCUREȘTI
        </div>
      </div>

      {/* Headlights */}
      <div className="absolute left-1/2 bottom-[18%] -translate-x-1/2 w-full max-w-[900px] h-[400px] pointer-events-none">
        {lightsOn && (
          <>
            <div className="absolute left-[18%] top-[35%] w-48 h-48 rounded-full animate-headlight"
              style={{ background: "radial-gradient(circle, hsl(60 100% 95% / 0.95) 0%, hsl(60 80% 70% / 0.4) 30%, transparent 70%)" }} />
            <div className="absolute right-[18%] top-[35%] w-48 h-48 rounded-full animate-headlight"
              style={{ background: "radial-gradient(circle, hsl(60 100% 95% / 0.95) 0%, hsl(60 80% 70% / 0.4) 30%, transparent 70%)" }} />
          </>
        )}
      </div>

      {/* Car */}
      <img
        src={mercedesImg}
        alt="Mercedes-Benz"
        width={1280}
        height={768}
        className={`absolute left-1/2 bottom-[10%] -translate-x-1/2 w-[90%] max-w-[800px] transition-all duration-700 ${
          lightsOn ? "brightness-100 drop-shadow-[0_30px_40px_hsl(var(--dinamo-red)/0.5)]" : "brightness-[0.18]"
        }`}
      />

      {/* Floor reflection */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[hsl(0_0%_0%)] to-transparent pointer-events-none" />

      {/* Key fob */}
      <div className={`absolute left-1/2 bottom-8 -translate-x-1/2 z-30 transition-all duration-700 ${keyHidden ? "opacity-0 translate-y-8 pointer-events-none" : "opacity-100"}`}>
        <div className="bg-[hsl(0_0%_8%)] border border-[hsl(0_0%_18%)] rounded-2xl px-6 py-4 flex flex-col items-center gap-3 shadow-2xl">
          <button
            onClick={handleStart}
            aria-label="Pornește mașina"
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[hsl(var(--dinamo-red))] to-[hsl(var(--dinamo-red-deep))] animate-pulse-key border-2 border-[hsl(0_0%_25%)] active:scale-95 transition-transform"
          />
          <span className="font-tech text-xs tracking-widest text-[hsl(var(--muted-foreground))] uppercase">
            Apasă cheia
          </span>
        </div>
      </div>

      {/* Garage door */}
      <div
        className={`absolute inset-0 z-20 transition-transform duration-[1500ms] pointer-events-none`}
        style={{
          transform: doorUp ? "translateY(-100%)" : "translateY(0)",
          transitionTimingFunction: "cubic-bezier(0.7, 0, 0.3, 1)",
        }}
      >
        <div className="h-full w-full flex flex-col">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 border-b border-[hsl(0_0%_4%)]"
              style={{
                background: `linear-gradient(180deg, hsl(0 0% ${8 + (i % 2) * 3}%) 0%, hsl(0 0% ${4 + (i % 2) * 2}%) 100%)`,
                boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.6), inset 0 2px 2px hsl(0 0% 14%)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
