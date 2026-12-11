"use client";

import { useEffect, useRef, useState } from "react";

type Point = [number, number];

export function MovingGlobe({ haloClearance = false }: { haloClearance?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    let points: Point[] = [];
    let frame = 0;
    let angle = -0.16;
    let previous = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let didPaint = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    fetch("/assets/globe-dots.json")
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Point[]) => {
        points = data;
        if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
      })
      .catch(() => {
        points = [];
      });

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      if (!visible || document.hidden) {
        frame = 0;
        previous = 0;
        return;
      }
      if (!reducedMotion.matches && previous) {
        angle += ((time - previous) / 1000) * 0.042;
      }
      previous = time;
      context.clearRect(0, 0, width, height);

      const radius = Math.min(width * 0.48, height * 0.48) * (haloClearance ? 0.6 : 1);
      const cx = width * 0.53;
      const cy = height * 0.51;
      if (radius <= 0) {
        frame = requestAnimationFrame(draw);
        return;
      }

      const glow = context.createRadialGradient(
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
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fillStyle = glow;
      context.shadowColor = "rgba(0, 87, 168, .32)";
      context.shadowBlur = radius * 0.22;
      context.fill();
      context.shadowBlur = 0;

      const rotation = angle;
      for (const [lonTenths, latTenths] of points) {
        const lon = (lonTenths / 10 + rotation * (180 / Math.PI)) * (Math.PI / 180);
        const lat = (latTenths / 10) * (Math.PI / 180);
        const cosLat = Math.cos(lat);
        const x3 = cosLat * Math.sin(lon);
        const y3 = Math.sin(lat);
        const z3 = cosLat * Math.cos(lon);
        if (z3 <= 0.012) continue;
        const x = cx + x3 * radius * 0.97;
        const y = cy - y3 * radius * 0.97;
        const alpha = 0.28 + z3 * 0.66;
        context.beginPath();
        context.arc(x, y, z3 > 0.72 ? 1.05 : 0.78, 0, Math.PI * 2);
        context.fillStyle = `rgba(7, 29, 73, ${alpha})`;
        context.fill();
      }
      if (points.length && !didPaint) {
        didPaint = true;
        setReady(true);
      }

      // Fine, unlabeled arcs add a sense of connection without implying routes.
      const project = (lonDegrees: number, latDegrees: number) => {
        const lon = (lonDegrees + rotation * (180 / Math.PI)) * (Math.PI / 180);
        const lat = latDegrees * (Math.PI / 180);
        const z = Math.cos(lat) * Math.cos(lon);
        return {
          x: cx + Math.cos(lat) * Math.sin(lon) * radius * 0.97,
          y: cy - Math.sin(lat) * radius * 0.97,
          z,
        };
      };
      const arcSets = [[-105, 35, -15, 48], [-105, 35, 25, -20], [-15, 48, 25, -20]];
      for (const [lonA, latA, lonB, latB] of arcSets) {
        const a = project(lonA, latA);
        const b = project(lonB, latB);
        if (a.z <= 0 || b.z <= 0) continue;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - radius * 0.23, b.x, b.y);
        context.strokeStyle = "rgba(47, 99, 255, .46)";
        context.lineWidth = 1.05;
        context.stroke();
        for (const point of [a, b]) {
          context.beginPath();
          context.arc(point.x, point.y, 3.1, 0, Math.PI * 2);
          context.fillStyle = "#d4af37";
          context.fill();
        }
      }

      context.beginPath();
      context.arc(cx, cy, radius, -Math.PI * 0.48, Math.PI * 0.48);
      context.strokeStyle = "rgba(47, 99, 255, .45)";
      context.lineWidth = 1.1;
      context.stroke();
      frame = reducedMotion.matches ? 0 : requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    const handleVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!document.hidden && visible && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };
    const handleMotionPreference = () => {
      if (reducedMotion.matches) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        if (visible && !document.hidden) frame = requestAnimationFrame(draw);
      } else if (visible && !document.hidden && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", handleMotionPreference);
    window.addEventListener("resize", resize);
    resize();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleMotionPreference);
      window.removeEventListener("resize", resize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="globe-scene" data-ready={ready} data-halo-clearance={haloClearance} aria-hidden="true">
      <img className="globe-poster" src="/assets/globe-poster.svg" alt="" />
      <canvas ref={canvasRef} className="moving-globe" />
    </div>
  );
}
