import Image from "next/image";

export function WorldMap() {
  return (
    <figure
      className="world-map"
      aria-label="Illustrative world map with international connections"
    >
      <Image
        src="/assets/world-map.svg"
        alt=""
        width={720}
        height={360}
        sizes="(max-width: 650px) 90vw, 46vw"
      />
      <svg viewBox="0 0 720 360" aria-hidden="true">
        <path
          d="M150 117 Q240 49 330 83 Q370 49 410 261 Q280 83 150 117"
          fill="none"
          stroke="#0057a8"
          strokeWidth="1.6"
        />
        {[
          [150, 117],
          [330, 83],
          [410, 261],
        ].map(([x, y]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="5"
            fill="#d4af37"
            stroke="#071d49"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </figure>
  );
}
