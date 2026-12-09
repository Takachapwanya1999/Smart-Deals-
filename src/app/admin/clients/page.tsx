import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSession } from "@/lib/staff";
import { management } from "@/lib/roles";
export default async function Clients({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { db, role } = await staffSession();
  if (!management(role)) redirect("/admin");
  const supplied = (await searchParams).q;
  const q =
    typeof supplied === "string"
      ? supplied.slice(0, 100).replace(/[%_\\]/g, "")
      : "";
  let query = db
    .from("operations_clients")
    .select("*")
    .order("last_request", { ascending: false })
    .limit(100);
  if (q) query = query.ilike("email", "%" + q + "%");
  const { data, error } = await query;
  return (
    <>
      <h2>Clients</h2>
      <form className="form panel">
        <label className="field">
          Search by email
          <input name="q" defaultValue={q} maxLength={100} />
        </label>
        <button className="button blue">Search clients</button>
      </form>
      {error ? (
        <p className="notice error">Clients could not be loaded.</p>
      ) : data?.length ? (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Requests</th>
                <th scope="col">Latest request</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.email}>
                  <td>{row.full_name}</td>
                  <td>{row.email}</td>
                  <td>{row.requests}</td>
                  <td>
                    <Link
                      href={"/admin/enquiries/" + row.latest_id}
                      className="text-link"
                    >
                      {row.latest_reference}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty">No clients match this view.</p>
      )}
    </>
  );
}
