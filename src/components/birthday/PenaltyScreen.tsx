import { useEffect, useRef, useState } from "react";
import carImg from "@/assets/mercedes.png";
import rapidImg from "@/assets/rapid.png";

interface Props {
  onComplete: () => void;
}

interface Logo {
  x: number;
  y: number;
  collected: boolean;
}

interface Dash { y: number; }

const TARGET = 6;

export const PenaltyScreen = ({ onComplete }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const completedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;

    const audio = new Audio("/2026-05-05%2021-37-31.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.9;
    let audioStarted = false;

    const startAudio = () => {
      if (audioStarted) return;
      audioStarted = true;
      audio.currentTime = 0;
      audio.play().catch(() => {
        audioStarted = false;
      });
    };

    const stopAudio = () => {
      if (!audioStarted) return;
      audio.pause();
      audio.currentTime = 0;
      audioStarted = false;
    };

    const CAR_W = 240;
    const CAR_HALF = CAR_W / 2;

    const carImage = new Image(); carImage.src = carImg;
    const crowImage = new Image(); crowImage.src = rapidImg;

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const state = {
      car: { x: canvas.width / 2, targetX: canvas.width / 2 },
      logos: [] as Logo[],
      dashes: [] as Dash[],
      score: 0,
      speed: 1.1,
      spawnCooldown: 0,
    };

    for (let i = 0; i < 12; i++) state.dashes.push({ y: i * 80 });

    const roadBounds = () => {
      const w = Math.min(canvas.width * 0.7, 420);
      return { x: (canvas.width - w) / 2, w };
    };

    const spawnLogo = () => {
      const r = roadBounds();
      state.logos.push({
        x: r.x + 40 + Math.random() * (r.w - 80),
        y: -50,
        collected: false,
      });
    };

    const drawCrow = (x: number, y: number) => {
      const size = 56;

      // glow circle behind
      ctx.beginPath();
      ctx.arc(x, y, size / 2 + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,23,68,0.25)";
      ctx.fill();

      if (crowImage.complete && crowImage.naturalWidth) {
        const ratio = crowImage.naturalWidth / crowImage.naturalHeight;
        const w = size * ratio;
        ctx.save();
        ctx.shadowColor = "rgba(255,23,68,0.35)";
        ctx.shadowBlur = 14;
        ctx.drawImage(crowImage, x - w / 2, y - size / 2, w, size);
        ctx.restore();
        return;
      }

      // fallback (in case image isn't loaded)
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(10,10,10,0.95)";
      ctx.beginPath();
      ctx.ellipse(0, 4, size * 0.28, size * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawRoad = () => {
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const r = roadBounds();
      ctx.fillStyle = "#222";
      ctx.fillRect(r.x, 0, r.w, canvas.height);
      ctx.fillStyle = "#ff1744";
      ctx.fillRect(r.x - 6, 0, 6, canvas.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(r.x + r.w, 0, 6, canvas.height);
      ctx.fillStyle = "#f5f5f5";
      state.dashes.forEach(d => {
        ctx.fillRect(canvas.width / 2 - 4, d.y, 8, 40);
      });
    };

    const drawLogo = (l: Logo) => {
      drawCrow(l.x, l.y);
    };

    const drawCar = () => {
      const cx = state.car.x;
      const cy = canvas.height - 80;
      const w = CAR_W;
      if (carImage.complete && carImage.naturalWidth) {
        const ratio = carImage.naturalHeight / carImage.naturalWidth;
        const h = w * ratio;
        const x = cx - w / 2;
        const y = cy - h / 2;
        ctx.save();
        ctx.shadowColor = "rgba(255,23,68,0.5)";
        ctx.shadowBlur = 25;
        ctx.drawImage(carImage, x, y, w, h);
        ctx.restore();
      }
    };

    const update = () => {
      state.car.x += (state.car.targetX - state.car.x) * 0.18;
      const r = roadBounds();
      if (state.car.x < r.x + CAR_HALF) state.car.x = r.x + CAR_HALF;
      if (state.car.x > r.x + r.w - CAR_HALF) state.car.x = r.x + r.w - CAR_HALF;

      state.dashes.forEach(d => { d.y += state.speed; });
      state.dashes.forEach(d => { if (d.y > canvas.height) d.y -= 12 * 80; });

      state.logos.forEach(l => { l.y += state.speed; });
      state.logos = state.logos.filter(l => l.y < canvas.height + 50 && !l.collected);

      state.spawnCooldown -= 1;
      if (state.spawnCooldown <= 0) {
        spawnLogo();
        state.spawnCooldown = 120 + Math.random() * 80;
      }

      const cx = state.car.x;
      const cy = canvas.height - 80;
      state.logos.forEach(l => {
        if (Math.hypot(l.x - cx, l.y - cy) < 90) {
          l.collected = true;
          state.score += 1;
          state.speed = Math.min(state.speed + 0.04, 2.1);
          setScore(state.score);
          if (state.score >= TARGET && !completedRef.current) {
            completedRef.current = true;
            stopAudio();
            setTimeout(() => onComplete(), 700);
          }
        }
      });
    };

    const loop = () => {
      drawRoad();
      state.logos.forEach(drawLogo);
      drawCar();
      update();
      raf = requestAnimationFrame(loop);
    };
    loop();

    const getX = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const t = "touches" in e ? e.touches[0] || (e as TouchEvent).changedTouches[0] : (e as MouseEvent);
      return t.clientX - rect.left;
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if ("touches" in e) e.preventDefault();
      startAudio();
      state.car.targetX = getX(e);
      setShowHint(false);
    };

    const onKey = (e: KeyboardEvent) => {
      const r = roadBounds();
      if (e.key === "ArrowLeft") state.car.targetX = Math.max(r.x + CAR_HALF, state.car.targetX - 40);
      if (e.key === "ArrowRight") state.car.targetX = Math.min(r.x + r.w - CAR_HALF, state.car.targetX + 40);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") startAudio();
      setShowHint(false);
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchstart", onMove, { passive: false });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("keydown", onKey);

    return () => {
      stopAudio();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("touchstart", onMove);
      canvas.removeEventListener("touchmove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [onComplete]);

  return (
    <div className="relative h-full w-full bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
        <div className="font-tech text-lg sm:text-xl px-6 py-2 rounded-full bg-[hsl(0_0%_5%/0.85)] border-2 border-[hsl(var(--dinamo-red))] text-[hsl(var(--dinamo-red))] tracking-widest">
          CIORI: {score}/{TARGET}
        </div>
      </div>

      {showHint && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-10 text-center pointer-events-none animate-fade-scale-in px-4">
          <div className="font-display text-2xl sm:text-3xl text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            Colectează logo-urile!
          </div>
          <div className="font-body text-sm text-[hsl(var(--dinamo-white)/0.85)] mt-1">
            Mișcă mașina cu degetul / mouse-ul / săgeți
          </div>
        </div>
      )}
    </div>
  );
};
