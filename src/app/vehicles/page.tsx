import Link from "next/link";
import { PageIntro } from "@/components/site";
import { VehicleCards } from "@/components/vehicles";
import { listVehicles } from "@/lib/db";
export const metadata = {
  title: "Vehicle Marketplace",
  description:
    "Browse approved vehicle listings or request assistance sourcing a vehicle.",
  alternates: { canonical: "/vehicles" },
};
const filters = [
  ["make", "Make"],
  ["model", "Model"],
  ["year", "Year"],
  ["price", "Maximum price"],
  ["mileage", "Maximum mileage (km)"],
  ["transmission", "Transmission"],
  ["availability", "Availability"],
  ["currency", "Price currency"],
];
export default async function Marketplace({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const q = Object.fromEntries(
    Object.entries(search).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
  const page = /^\d{1,5}$/.test(q.page ?? "") ? Math.max(1, Number(q.page)) : 1;
  const vehicles = await listVehicles(24, { ...q, page: String(page) });
  const link = (p: number) =>
    "/vehicles?" + new URLSearchParams({ ...q, page: String(p) });
  return (
    <>
      <PageIntro
        label="Motor Vehicles"
        title="Vehicle Marketplace."
        description="Explore current listings by model, specifications and availability."
      />
      <section className="section">
        <div className="shell stack">
          <form className="panel form">
            <div className="fields">
              {filters.map(([name, label]) => (
                <label className="field" key={name}>
                  {label}
                  {name === "availability" ? (
                    <select name={name} defaultValue={q[name]}>
                      <option value="">Any</option>
                      <option>Available</option>
                      <option>Reserved</option>
                      <option>Sold</option>
                    </select>
                  ) : (
                    <input
                      name={name}
                      defaultValue={
                        q[name] ?? (name === "currency" ? "ZAR" : "")
                      }
                      maxLength={60}
                    />
                  )}
                </label>
              ))}
            </div>
            <div className="actions">
              <button className="button blue">Search vehicles</button>
              <Link className="button" href="/vehicles">
                Clear filters
              </Link>
            </div>
          </form>
          <VehicleCards vehicles={vehicles} />
          <div className="actions">
            {vehicles && page > 1 && (
              <Link className="button blue" href={link(page - 1)}>
                Previous page
              </Link>
            )}
            {vehicles?.length === 24 && (
              <Link className="button blue" href={link(page + 1)}>
                Next page
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
