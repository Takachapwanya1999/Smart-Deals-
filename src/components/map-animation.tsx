"use client";
import { useEffect, useRef, useState, type ComponentType } from "react";

export function MapAnimation() {
  const marker = useRef<HTMLSpanElement>(null);
  const [Animation, setAnimation] = useState<ComponentType | null>(null);
  useEffect(() => {
    let active = true;
    const figure = marker.current?.parentElement;
    if (!figure) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./map-routes")
        .then(({ MapRoutes }) => {
          if (active) setAnimation(() => MapRoutes);
        })
        .catch(() => undefined);
    });
    observer.observe(figure);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);
  return (
    <>
      <span ref={marker} hidden />
      {Animation && <Animation />}
    </>
  );
}
