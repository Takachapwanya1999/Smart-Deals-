import Link from "next/link";
import { ArrowRight, CarFront } from "lucide-react";
import { currency, type VehicleSummary } from "@/lib/db";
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
export function VehicleCards({
  vehicles,
  filtered = false,
}: {
  vehicles: VehicleSummary[] | null;
  filtered?: boolean;
}) {
  if (!vehicles?.length)
    return (
      <div className="vehicle-empty">
        <span className="vehicle-empty-icon">
          <CarFront size={29} aria-hidden="true" />
        </span>
        <div>
          <h3>
            {vehicles === null
              ? "Listings are temporarily unavailable."
              : filtered
                ? "No vehicles match those filters."
                : "Looking for a specific vehicle?"}
          </h3>
          <p>
            {vehicles === null
              ? "You can still tell us what you are looking for and the Motor Vehicles team can review your sourcing request."
              : filtered
                ? "Try another make, model or filter, or tell us the vehicle you are searching for."
                : "There are no listings today. Tell us the make, model and budget you have in mind for a sourcing request."}
          </p>
        </div>
        <Link className="button blue" href="/quote?division=vehicles">
          Request a vehicle <ArrowRight size={16} />
        </Link>
      </div>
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
