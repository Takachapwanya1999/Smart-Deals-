import Link from "next/link";
import { services } from "@/lib/catalogue";
import { staffSession } from "@/lib/staff";
import { RequestNotice } from "@/components/request";
import { finance, management, operates } from "@/lib/roles";
const columns = ["Reference", "Division", "Client", "Latest stage", "Received"];
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; notice?: string; page?: string }>;
}) {
  const { db, role } = await staffSession();
  const { division, notice, page: requestedPage } = await searchParams;
  const page = Math.max(1, Math.min(10000, Number(requestedPage) || 1));
  const allowed = services.filter((s) => operates(role, s.id) || finance(role));
  let request = db.from("operations_enquiries").select("*");
  if (division && allowed.some((s) => s.id === division))
    request = request.eq("division", division);
  const range = (page - 1) * 30;
  const [result, metrics, audit] = await Promise.all([
    request.order("created_at", { ascending: false }).range(range, range + 29),
    db.rpc("operations_metrics"),
    management(role)
      ? db
          .from("audit")
          .select("id,relation,operation,record_key,occurred_at")
          .order("id", { ascending: false })
          .limit(15)
      : null,
  ]);
  const labels: Record<string, string> = {
    clients: "Total clients",
    new_enquiries: "New enquiries",
    active_cases: "Active cases",
    pending_quotations: "Pending quotations",
    confirmed_bookings: "Confirmed bookings",
    active_shipments: "Active shipments",
    vehicle_inventory: "Vehicle inventory",
    outstanding_invoices: "Outstanding invoices",
    completed_services: "Completed services",
  };
  return (
    <>
      <RequestNotice notice={notice} />
      <h2>Overview</h2>
      {metrics.error ? (
        <p className="notice error">Metrics could not be loaded.</p>
      ) : (
        <div className="benefits">
          {Object.entries(metrics.data ?? {})
            .filter(([key]) => labels[key])
            .map(([key, value]) => (
              <div key={key} className="notice">
                <strong>{String(value)}</strong> {labels[key]}
              </div>
            ))}
        </div>
      )}
      <h2>Enquiries and clients</h2>
      <form className="form panel">
        <label className="field">
          Filter by division
          <select name="division" defaultValue={division}>
            <option value="">All accessible divisions</option>
            {allowed.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <button className="button blue">Apply filter</button>
      </form>
      {result.error ? (
        <p className="notice error">Enquiries could not be loaded.</p>
      ) : result.data?.length ? (
        <>
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.data.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link
                        className="text-link"
                        href={"/admin/enquiries/" + item.id}
                      >
                        {item.reference}
                      </Link>
                    </td>
                    <td>
                      {services.find((s) => s.id === item.division)?.name ??
                        "General"}
                    </td>
                    <td>{item.full_name}</td>
                    <td>{item.stage ?? "—"}</td>
                    <td>
                      {new Date(item.created_at).toLocaleDateString("en-ZA")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="actions">
            {page > 1 && (
              <Link
                className="button"
                href={
                  "/admin?" +
                  new URLSearchParams({
                    page: String(page - 1),
                    division: division ?? "",
                  })
                }
              >
                Previous page
              </Link>
            )}
            {result.data.length === 30 && (
              <Link
                className="button"
                href={
                  "/admin?" +
                  new URLSearchParams({
                    page: String(page + 1),
                    division: division ?? "",
                  })
                }
              >
                Next page
              </Link>
            )}
          </div>
        </>
      ) : (
        <p className="empty">No enquiries match this view.</p>
      )}
      {audit && (
        <>
          <h2>Recent audit activity</h2>
          {audit.data?.length ? (
            <div className="panel table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Time</th>
                    <th scope="col">Record type</th>
                    <th scope="col">Operation</th>
                    <th scope="col">Record identifier</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.data.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {new Date(row.occurred_at).toLocaleString("en-ZA")}
                      </td>
                      <td>{row.relation}</td>
                      <td>{row.operation}</td>
                      <td>{row.record_key}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">No audit entries to display.</p>
          )}
        </>
      )}
    </>
  );
}
