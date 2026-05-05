import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface Props {
  onReplay: () => void;
}

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; color: string;
}
interface Rocket {
  x: number; y: number; targetY: number; color: string;
}

interface Captain {
  id: number;
  x: number;
  y: number;
  rot: number;
  scale: number;
  createdAt: number;
}

const COLORS = ["#ff1744", "#ffffff", "#ff5252", "#ffcdd2", "#d50000"];

export const RevealScreen = ({ onReplay }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [captains, setCaptains] = useState<Captain[]>([]);

  const capitanSrc = useMemo(() => {
    return "/rom-capitan.png";
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest("button")) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCaptains(prev => {
      const now = Date.now();
      const next: Captain = {
        id: (prev[0]?.id ?? 0) + 1,
        x,
        y,
        rot: -12 + Math.random() * 24,
        scale: 0.85 + Math.random() * 0.35,
        createdAt: now,
      };
      const list = [next, ...prev].filter(c => now - c.createdAt < 5000);
      return list.length > 25 ? list.slice(0, 25) : list;
    });
  };

  useEffect(() => {
    if (!captains.length) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setCaptains(prev => prev.filter(c => now - c.createdAt < 5000));
    }, 250);
    return () => window.clearInterval(id);
  }, [captains.length]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let frame = 0;
    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const explode = (x: number, y: number, color: string) => {
      const n = 60 + Math.floor(Math.random() * 40);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 5 + 1;
        particles.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 1,
          color,
        });
      }
    };

    const loop = () => {
      // trailing fade
      ctx.fillStyle = "rgba(5,5,5,0.18)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (frame % 25 === 0) {
        rockets.push({
          x: Math.random() * canvas.width,
          y: canvas.height,
          targetY: canvas.height * (0.1 + Math.random() * 0.25),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y -= 6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();
        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.vx *= 0.99;
        p.life -= 0.012;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      frame++;
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      className="relative h-full w-full overflow-hidden bg-reveal"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {captains.map(c => (
        <img
          key={c.id}
          src={capitanSrc}
          alt="Rom capitan"
          className="absolute z-20 select-none pointer-events-none animate-fade-scale-in"
          style={{
            left: c.x,
            top: c.y,
            width: "clamp(90px, 18vw, 150px)",
            transform: `translate(-50%, -50%) rotate(${c.rot}deg) scale(${c.scale})`,
            filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.55))",
          }}
        />
      ))}

      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center text-center px-6 animate-fade-scale-in" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
        <div className="font-tech font-black neon-white-red leading-none" style={{ fontSize: "clamp(5rem, 18vw, 12rem)" }}>
          24
        </div>
        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl mt-4 text-[hsl(var(--dinamo-red))] drop-shadow-[0_0_18px_hsl(var(--dinamo-red)/0.7)]">
          La mulți ani, Răzvan!
        </h1>
        <p className="font-body text-base sm:text-lg text-[hsl(0_0%_82%)] mt-6 max-w-[500px]">
          Multă sănătate în continuare, reușite cât mai mari și succes în tot ce îți dorești să faci pe viitor! Să fii iubit în continuare, înconjurat doar de oameni dragi și să îți crească mare! Te pupă Gălățeanul.
        </p>

        <div className="mt-8 inline-flex items-center justify-center px-6 py-2 rounded-full border-2 border-[hsl(var(--dinamo-red))] bg-[hsl(var(--dinamo-red)/0.08)]">
          <span className="font-tech text-sm sm:text-base text-[hsl(var(--dinamo-red))] uppercase" style={{ letterSpacing: "0.3em" }}>
            ★ Dinamo ★
          </span>
        </div>

        <button
          onClick={onReplay}
          className="mt-10 font-tech tracking-widest uppercase text-white px-8 py-3 rounded-full bg-gradient-to-r from-[hsl(var(--dinamo-red))] to-[hsl(var(--dinamo-red-deep))] shadow-[0_8px_24px_-4px_hsl(var(--dinamo-red)/0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-4px_hsl(var(--dinamo-red)/0.8)] transition-all"
        >
          ↻ Replay
        </button>
      </div>
    </div>
  );
};
