import Image from "next/image";
import { MapAnimation } from "./map-animation";

export function WorldMap() {
  return (
    <figure
      className="world-map"
      aria-label="Illustrative world map with international connections"
    >
      <Image
        src="/assets/world-map.webp"
        alt=""
        width={720}
        height={360}
        sizes="(max-width: 650px) 90vw, 46vw"
      />
      <MapAnimation />
    </figure>
  );
}
