import { sessionDb } from "@/lib/db";
import { offerConsultation, respondConsultation } from "@/lib/consultation";
export async function Consultations({
  id,
  managed,
  client,
}: {
  id: string;
  managed: boolean;
  client: boolean;
}) {
  const db = await sessionDb();
  const { data, error } =
    (await db
      ?.from("consultations")
      .select("id,starts_at,status")
      .eq("enquiry_id", id)
      .neq("status", "withdrawn")
      .order("starts_at")) ?? {};
  return (
    <div className="panel stack">
      <h2>Consultation</h2>
      {error ? (
        <p className="notice error">Consultation times could not be loaded.</p>
      ) : data?.length ? (
        data.map((slot) => (
          <div key={slot.id} className="notice stack">
            <p>
              <strong>
                {slot.status === "confirmed" ? "Confirmed" : "Offered"}
              </strong>{" "}
              ·{" "}
              {new Date(slot.starts_at).toLocaleString("en-ZA", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Africa/Johannesburg",
              })}{" "}
              SAST
            </p>
            {slot.status === "offered" &&
              new Date(slot.starts_at) > new Date() && (
                <form action={respondConsultation}>
                  <input type="hidden" name="request" value={id} />
                  <input type="hidden" name="slot" value={slot.id} />
                  {client && (
                    <button
                      className="button blue"
                      name="decision"
                      value="confirm"
                    >
                      Confirm this time
                    </button>
                  )}
                  {managed && (
                    <button className="button" name="decision" value="withdraw">
                      Withdraw offer
                    </button>
                  )}
                </form>
              )}
          </div>
        ))
      ) : (
        <p>No consultation times have been offered.</p>
      )}
      {managed && !data?.some((s) => s.status === "confirmed") && (
        <form className="form" action={offerConsultation}>
          <input type="hidden" name="id" value={id} />
          <label className="field">
            Proposed time in South African Standard Time
            <input type="datetime-local" name="starts" required />
          </label>
          <button className="button blue">Offer appointment</button>
        </form>
      )}
    </div>
  );
}
