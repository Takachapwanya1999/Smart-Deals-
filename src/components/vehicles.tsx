import Link from "next/link";
import { ArrowRight, CarFront } from "lucide-react";
import { currency, type Vehicle } from "@/lib/db";
export function VehiclePhoto({ src, alt }: { src?: string; alt: string }) {
  let safe: string | undefined;
  try {
    const url = new URL(src ?? "");
    if (url.protocol === "https:") safe = url.toString();
  } catch {}
  return (
    <div className="vehicle-image">
      {safe ? (
        <img
          src={safe}
          alt={alt}
          loading="lazy"
          width="640"
          height="380"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <div style={{ height: "100%", display: "grid", placeItems: "center" }}>
          <CarFront aria-hidden="true" size={38} />
        </div>
      )}
    </div>
  );
}
export function VehicleCards({ vehicles }: { vehicles: Vehicle[] | null }) {
  if (!vehicles?.length)
    return (
      <p className="empty">
        {vehicles === null
          ? "Vehicle listings are currently unavailable."
          : "No vehicle listings match this view."}{" "}
        <Link className="text-link" href="/quote?division=vehicles">
          Request vehicle sourcing <ArrowRight size={15} />
        </Link>
      </p>
    );
  return (
    <div className="inventory-grid">
      {vehicles.map((v) => (
        <article className="service-card" key={v.id}>
          <VehiclePhoto src={v.images[0]} alt={v.make + " " + v.model} />
          <div className="vehicle-body">
            <h3>
              {v.year} {v.make} {v.model}
            </h3>
            <p>
              {v.mileage.toLocaleString("en-ZA")} km · {v.transmission} ·{" "}
              {v.availability}
            </p>
            <p>
              <strong>{currency(v.price, v.currency)}</strong>
            </p>
            <Link className="text-link" href={"/vehicles/" + v.id}>
              View vehicle <ArrowRight size={15} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
