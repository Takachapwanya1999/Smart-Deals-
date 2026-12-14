"use client";

import { useEffect, useRef, useState } from "react";

type Point = [number, number, number];

function project([longitude, latitude]: [number, number]): Point {
  const lon = (longitude * Math.PI) / 1800;
  const lat = (latitude * Math.PI) / 1800;
  return [
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon),
  ];
}

const shades = Array.from(
  { length: 8 },
  (_, i) => "rgba(7,29,73," + (0.24 + i * 0.1) + ")",
);

export function MovingGlobe({
  haloClearance = false,
}: {
  haloClearance?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const sphere = document.createElement("canvas");
    const base = sphere.getContext("2d");
    if (!base) return;
    const abort = new AbortController();
    let points: Point[] = [];
    let frame = 0;
    let angle = -0.32;
    let previous = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let didPaint = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const schedule = () => {
      if (frame) cancelAnimationFrame(frame);
      previous = 0;
      frame =
        visible && !document.hidden && points.length
          ? requestAnimationFrame(draw)
          : 0;
    };

    fetch("/assets/globe-dots.json", { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: [number, number][]) => {
        if (abort.signal.aborted) return;
        points = data.map(project);
        schedule();
      })
      .catch(() => {
        /* The static globe remains visible. */
      });

    let radius = 0,
      cx = 0,
      cy = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      sphere.width = canvas.width = Math.round(width * ratio);
      sphere.height = canvas.height = Math.round(height * ratio);
      base.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      radius = Math.min(width, height) * (haloClearance ? 0.288 : 0.415);
      cx = width * (haloClearance ? 0.53 : 0.5);
      cy = height * 0.5;
      if (!radius) return;
      const glow = base.createRadialGradient(
        cx - radius * 0.14,
        cy - radius * 0.18,
        radius * 0.12,
        cx,
        cy,
        radius * 1.16,
      );
      glow.addColorStop(0, "rgba(244, 248, 252, .98)");
      glow.addColorStop(0.72, "rgba(220, 234, 245, .92)");
      glow.addColorStop(0.94, "rgba(155, 187, 212, .84)");
      glow.addColorStop(1, "rgba(0, 87, 168, .16)");
      base.beginPath();
      base.arc(cx, cy, radius, 0, Math.PI * 2);
      base.fillStyle = glow;
      base.shadowColor = "rgba(0, 87, 168, .18)";
      base.shadowBlur = radius * 0.14;
      base.fill();
      base.shadowBlur = 0;

      schedule();
    };

    const draw = (time: number) => {
      frame = 0;
      if (!visible || document.hidden || !radius) return;
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
      if (previous && time - previous < 1000 / 24) return;
      if (previous) angle += Math.min(time - previous, 100) * 0.000042;
      previous = time;
      context.clearRect(0, 0, width, height);
      context.drawImage(sphere, 0, 0, width, height);

      // Rotate the prepared unit vectors once per frame, batching dots by depth.
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const layers = shades.map(() => new Path2D());
      for (const [x0, y0, z0] of points) {
        const z = z0 * cos - x0 * sin;
        if (z <= 0.012) continue;
        const x = cx + (x0 * cos + z0 * sin) * radius * 0.97;
        const y = cy - y0 * radius * 0.97;
        const size = Math.max(0.65, radius * (z > 0.72 ? 0.0053 : 0.0038));
        const layer = layers[Math.min(7, Math.floor(z * 8))];
        layer.moveTo(x + size, y);
        layer.arc(x, y, size, 0, Math.PI * 2);
      }
      layers.forEach((layer, i) => {
        context.fillStyle = shades[i];
        context.fill(layer);
      });
      if (!didPaint) {
        didPaint = true;
        setReady(true);
      }

      // Fine, unlabeled arcs add a sense of connection without implying routes.
      const project = (lonDegrees: number, latDegrees: number) => {
        const lon = (lonDegrees + angle * (180 / Math.PI)) * (Math.PI / 180);
        const lat = latDegrees * (Math.PI / 180);
        const z = Math.cos(lat) * Math.cos(lon);
        return {
          x: cx + Math.cos(lat) * Math.sin(lon) * radius * 0.97,
          y: cy - Math.sin(lat) * radius * 0.97,
          z,
        };
      };
      const arcSets = [
        [-5, 48, 28, -26],
        [28, -26, 55, 25],
        [55, 25, 78, 15],
        [-5, 48, 55, 25],
      ];
      for (const [lonA, latA, lonB, latB] of arcSets) {
        const a = project(lonA, latA);
        const b = project(lonB, latB);
        if (a.z <= 0 || b.z <= 0) continue;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.quadraticCurveTo(
          (a.x + b.x) / 2,
          Math.min(a.y, b.y) - radius * 0.23,
          b.x,
          b.y,
        );
        context.strokeStyle = "rgba(0, 87, 168, .75)";
        context.lineWidth = 1.05;
        context.stroke();
        for (const point of [a, b]) {
          context.beginPath();
          context.arc(point.x, point.y, 4.2, 0, Math.PI * 2);
          context.strokeStyle = "#fff";
          context.lineWidth = 2;
          context.stroke();
          context.fillStyle = "#d4af37";
          context.fill();
        }
      }

      context.beginPath();
      context.arc(cx, cy, radius, -Math.PI * 0.48, Math.PI * 0.48);
      context.strokeStyle = "rgba(47, 99, 255, .45)";
      context.lineWidth = 1.1;
      context.stroke();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      abort.abort();
      sizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reducedMotion.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [haloClearance]);

  return (
    <div
      className="globe-scene"
      data-ready={ready}
      data-halo-clearance={haloClearance}
      aria-hidden="true"
    >
      <img className="globe-poster" src="/assets/globe-poster.svg" alt="" />
      <canvas ref={canvasRef} className="moving-globe" />
    </div>
  );
}
