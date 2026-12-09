import { redirect } from "next/navigation";
import { Input } from "@/components/intake";
import { RequestNotice } from "@/components/request";
import { saveVehicle } from "@/lib/admin-actions";
import { staffSession } from "@/lib/staff";
import { operates } from "@/lib/roles";
import { type Vehicle } from "@/lib/db";
const fields = [
  ["make", "Manufacturer"],
  ["model", "Model"],
  ["year", "Manufacturing year"],
  ["mileage", "Mileage (km)"],
  ["fuel", "Fuel type"],
  ["transmission", "Transmission"],
  ["condition", "Vehicle condition"],
  ["origin", "Country of origin"],
  ["price", "Price"],
  ["currency", "Currency code"],
  ["availability", "Availability"],
] as const;
function VehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  return (
    <form action={saveVehicle} className="panel form">
      <input type="hidden" name="id" value={vehicle?.id ?? ""} />
      <div className="fields">
        {fields.map(([name, label]) => (
          <Input
            key={name}
            field={{
              name,
              label,
              options:
                name === "transmission"
                  ? ["Automatic", "Manual", "CVT", "Other"]
                  : name === "availability"
                    ? ["Available", "Reserved", "Sold"]
                    : undefined,
            }}
            value={
              vehicle
                ? String(vehicle[name])
                : name === "currency"
                  ? "ZAR"
                  : name === "availability"
                    ? "Available"
                    : undefined
            }
          />
        ))}
      </div>
      <label className="field">
        Specifications
        <textarea
          name="specifications"
          maxLength={7000}
          defaultValue={vehicle?.specifications}
        />
      </label>
      <label className="field">
        Approved HTTPS photo links, one per line
        <textarea name="images" defaultValue={vehicle?.images.join("\n")} />
      </label>
      <label className="check">
        <input
          type="checkbox"
          name="published"
          defaultChecked={vehicle?.published}
        />{" "}
        Publish this listing
      </label>
      <div className="actions">
        <button className="button blue">Save listing</button>
        {vehicle && (
          <button
            formNoValidate
            className="button"
            name="intent"
            value="remove"
          >
            Remove listing
          </button>
        )}
      </div>
    </form>
  );
}
export default async function InventoryAdmin({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { db, role } = await staffSession();
  if (!operates(role, "vehicles")) redirect("/admin");
  const { data, error } = await db
    .from("vehicles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  return (
    <>
      <RequestNotice notice={(await searchParams).notice} />
      <h2>Vehicle inventory</h2>
      <details className="panel">
        <summary>
          <strong>Add a vehicle</strong>
        </summary>
        <VehicleForm />
      </details>
      {error ? (
        <p className="notice error">Inventory could not be loaded.</p>
      ) : data?.length ? (
        data.map((v) => (
          <details className="panel" key={v.id}>
            <summary>
              <strong>
                {v.year} {v.make} {v.model}
              </strong>{" "}
              · {v.published ? "Published" : "Draft"} · {v.availability}
            </summary>
            <VehicleForm vehicle={v} />
          </details>
        ))
      ) : (
        <p className="empty">No listings have been created.</p>
      )}
    </>
  );
}
