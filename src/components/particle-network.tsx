"use client";

import { useEffect, useRef } from "react";

// Cache the glows so the animation only needs to draw small images.
function glow(color: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 48;
  const ctx = sprite.getContext("2d")!;
  const fill = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.12, color);
  fill.addColorStop(0.22, color);
  fill.addColorStop(0.24, color + "66");
  fill.addColorStop(1, color + "00");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 48, 48);
  return sprite;
}

export function ParticleNetwork() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const blue = glow("#0057a8");
    const gold = glow("#d4af37");
    const nodes = Array.from({ length: 72 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      return {
        x: Math.random(),
        y: Math.random(),
        dx: Math.cos(angle) * 11,
        dy: Math.sin(angle) * 11,
        sprite: i % 4 ? blue : gold,
        size: 16 + Math.random() * 10,
      };
    });
    let width = 0,
      height = 0,
      count = 0;
    let frame = 0,
      last = 0;
    let mouseX = -500,
      mouseY = -500;

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 0.85;
      const radius = width < 600 ? 125 : 185;
      for (let i = 0; i < count; i++) {
        const p = nodes[i];
        p.x += p.dx * dt;
        p.y += p.dy * dt;
        if (p.x < 0 || p.x > width) p.dx *= -1;
        if (p.y < 0 || p.y > height) p.dy *= -1;

        const distance = Math.hypot(mouseX - p.x, mouseY - p.y);
        const proximity = Math.max(0, 1 - distance / 210);
        if (proximity) {
          ctx.strokeStyle = "#b8860b";
          ctx.globalAlpha = proximity;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.stroke();
        }
        ctx.strokeStyle = "#0057a8";
        for (let j = 0; j < i; j++) {
          const q = nodes[j];
          const d2 = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
          if (d2 >= radius * radius) continue;
          ctx.globalAlpha =
            (0.52 + proximity * 0.48) * (1 - d2 / (radius * radius));
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
        const size = p.size * (1 + proximity * 0.65);
        ctx.globalAlpha = 1;
        ctx.drawImage(p.sprite, p.x - size / 2, p.y - size / 2, size, size);
      }
    };

    const tick = (now: number) => {
      const elapsed = now - last;
      if (elapsed >= 32) {
        draw(Math.min(elapsed, 64) / 1000);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const refresh = () => {
      cancelAnimationFrame(frame);
      mouseX = mouseY = -500;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h || document.hidden) return;
      for (const p of nodes) {
        p.x *= w / (width || 1);
        p.y *= h / (height || 1);
      }
      width = w;
      height = h;
      count = Math.min(
        nodes.length,
        Math.ceil((w * h) / (w < 600 ? 12000 : 17500)),
      );
      const scale = Math.min(
        Math.max(1, devicePixelRatio),
        1.5,
        Math.sqrt(2400000 / (w * h)),
      );
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.scale(scale, scale);
      draw(0);
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };
    const leave = () => {
      mouseX = mouseY = -500;
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className="particle-network" aria-hidden="true" />;
}
