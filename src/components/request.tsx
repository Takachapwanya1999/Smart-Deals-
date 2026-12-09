import { Consultations } from "@/components/consultations";
import { sendMessage, decide } from "@/lib/account";
import { currency, sessionDb } from "@/lib/db";
import { Input } from "@/components/intake";
import { stages, services } from "@/lib/catalogue";
import {
  assignConsultant,
  billingAction,
  createBilling,
  updateStage,
} from "@/lib/admin-actions";
import { finance, management, operates } from "@/lib/roles";
const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" });
const notices: Record<string, string> = {
  saved: "Changes saved.",
  failed: "The change could not be saved. Check the values and permissions.",
  "message-sent": "Message sent.",
  "message-error": "The message could not be sent.",
  "quote-updated": "Quotation decision saved.",
  "quote-error": "The quotation could not be updated.",
  uploaded: "Document uploaded securely.",
};
export function RequestNotice({ notice }: { notice?: string }) {
  return notice && notices[notice] ? (
    <p
      role="status"
      className={"notice " + (/failed|error/.test(notice) ? "error" : "")}
    >
      {notices[notice]}
    </p>
  ) : null;
}
export async function RequestDetail({
  id,
  userId,
  role,
  notice,
}: {
  id: string;
  userId: string;
  role?: string;
  notice?: string;
}) {
  const db = (await sessionDb())!;
  let query = db.from("enquiries").select("*").eq("id", id);
  if (!role) query = query.eq("user_id", userId);
  const { data: item } = await query.maybeSingle();
  if (!item) return <p className="notice">This request is unavailable.</p>;
  const managed = role && operates(role, item.division),
    canBill = role && finance(role);
  const assignment = managed
    ? await db
        .from("assignments")
        .select("staff_id")
        .eq("enquiry_id", id)
        .maybeSingle()
    : null;
  const [updates, messages, bills, docs] = await Promise.all([
    db
      .from("updates")
      .select("*")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
    db.from("messages").select("*").eq("enquiry_id", id).order("created_at"),
    db
      .from("billing")
      .select("*,payments(id,cents,reference,created_at)")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
    db
      .from("documents")
      .select("id,filename,state")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
  ]);
  const name =
    services.find((s) => s.id === item.division)?.name ?? "General enquiry";
  const fields = services.find((s) => s.id === item.division)?.fields ?? [];
  return (
    <div className="stack">
      <RequestNotice notice={notice} />
      <div className="panel stack">
        <h2>{item.reference}</h2>
        <p>
          {name} · {formatDate(item.created_at)}
        </p>
        {role && (
          <p>
            {item.full_name} · {item.email} · {item.phone} · {item.country} ·
            Preferred contact: {item.contact_method}
          </p>
        )}
        {fields.map(
          (field) =>
            item.details[field.name] && (
              <p key={field.name}>
                <b>{field.label}</b> {item.details[field.name]}
              </p>
            ),
        )}
        {item.notes && <p style={{ whiteSpace: "pre-wrap" }}>{item.notes}</p>}
      </div>
      {managed && (
        <div className="panel stack">
          <h3>Assigned consultant</h3>
          {assignment?.data && <p>{assignment.data.staff_id}</p>}
          {role && management(role) && (
            <form action={assignConsultant} className="form">
              <input type="hidden" name="id" value={id} />
              <Input
                field={{
                  name: "consultant",
                  label: "Staff user UUID",
                  optional: true,
                }}
                value={assignment?.data?.staff_id}
              />
              <button className="button blue">Save assignment</button>
            </form>
          )}
        </div>
      )}
      <div className="split" style={{ alignItems: "start" }}>
        <div className="panel stack">
          <h2>Progress</h2>
          {updates.data?.map((u) => (
            <div key={u.id}>
              <h3>{u.stage}</h3>
              <small>{formatDate(u.created_at)}</small>
              {u.note && <p>{u.note}</p>}
            </div>
          ))}
          {!updates.data?.length && <p>No progress updates are available.</p>}
          {managed && (
            <form className="form" action={updateStage}>
              <input type="hidden" name="id" value={id} />
              <Input
                field={{
                  name: "stage",
                  label: "Progress stage",
                  options: [...stages],
                }}
              />
              <Input
                field={{
                  name: "note",
                  label: "Client-facing note",
                  optional: true,
                }}
              />
              <button className="button blue">Post update</button>
            </form>
          )}
        </div>
        {(!role || managed) && (
          <div className="panel stack">
            <h2>Messages</h2>
            {messages.data?.map((m) => (
              <div key={m.id} className="notice">
                <small>
                  {m.author === userId
                    ? "You"
                    : m.author === item.user_id
                      ? "Client"
                      : "Smart Deals Global"}{" "}
                  · {formatDate(m.created_at)}
                </small>
                <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
              </div>
            ))}
            {!messages.data?.length && <p>No messages yet.</p>}
            <form className="form" action={sendMessage}>
              <input type="hidden" name="id" value={id} />
              <input
                type="hidden"
                name="scope"
                value={role ? "admin" : "client"}
              />
              <label className="field">
                Message
                <textarea name="body" required maxLength={3000} />
              </label>
              <button className="button blue">Send message</button>
            </form>
          </div>
        )}
      </div>
      {(!role || managed) && (
        <Consultations id={id} managed={Boolean(managed)} client={!role} />
      )}
      <div className="panel stack">
        <h2>Quotations and invoices</h2>
        {bills.data?.map((b) => {
          const paid = b.payments.reduce(
            (sum: number, p: { cents: number }) => sum + Number(p.cents),
            0,
          );
          return (
            <div key={b.id} className="notice stack">
              <strong>
                {b.kind === "quotation" ? "Quotation" : "Invoice"} ·{" "}
                {currency(Number(b.total_cents) / 100, b.currency)} · {b.status}
              </strong>
              {b.kind === "invoice" && (
                <p>
                  Paid {currency(paid / 100, b.currency)} · Balance{" "}
                  {currency(
                    Math.max(0, b.total_cents - paid) / 100,
                    b.currency,
                  )}
                </p>
              )}
              <a className="text-link" href={"/api/billing/" + b.id}>
                Download PDF →
              </a>
              {b.payments.map((p: { id: string; reference: string }) => (
                <a
                  key={p.id}
                  className="text-link"
                  href={"/api/billing/" + b.id + "?payment=" + p.id}
                >
                  Download receipt for {p.reference} →
                </a>
              ))}
              {!role && b.kind === "quotation" && b.status === "issued" && (
                <form action={decide} className="actions">
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="request" value={id} />
                  <button
                    className="button blue"
                    name="decision"
                    value="accepted"
                  >
                    Accept quote
                  </button>
                  <button className="button" name="decision" value="declined">
                    Decline quote
                  </button>
                </form>
              )}
              {canBill && (
                <>
                  <form action={billingAction} className="actions">
                    <input type="hidden" name="id" value={b.id} />
                    {b.status === "draft" && (
                      <button
                        className="button blue"
                        name="intent"
                        value="issue"
                      >
                        Issue document
                      </button>
                    )}
                    {["draft", "issued"].includes(b.status) && !paid && (
                      <button className="button" name="intent" value="void">
                        Void
                      </button>
                    )}
                    {!["draft", "void"].includes(b.status) && (
                      <button className="button" name="intent" value="email">
                        Email to client
                      </button>
                    )}
                  </form>
                  {b.kind === "invoice" && b.status === "issued" && (
                    <form action={billingAction} className="form">
                      <input type="hidden" name="id" value={b.id} />
                      <div className="fields">
                        <Input
                          field={{ name: "amount", label: "Payment amount" }}
                        />
                        <Input
                          field={{
                            name: "reference",
                            label: "Payment reference",
                          }}
                        />
                      </div>
                      <button
                        className="button blue"
                        name="intent"
                        value="payment"
                      >
                        Record payment
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          );
        })}
        {!bills.data?.length && <p>No billing documents are available.</p>}
        {canBill && (
          <form className="form" action={createBilling}>
            <h3>Create a billing document</h3>
            <input type="hidden" name="enquiry" value={id} />
            <div className="fields">
              <label className="field">
                Document type
                <select name="kind">
                  <option value="quotation">Quotation</option>
                  <option value="invoice">Invoice</option>
                </select>
              </label>
              <Input
                field={{ name: "currency", label: "Currency code" }}
                value="ZAR"
              />
              <Input
                field={{
                  name: "discount",
                  label: "Discount amount",
                  optional: true,
                }}
              />
            </div>
            <label className="field">
              Line items, one description | amount per line
              <textarea name="lines" required maxLength={9000} />
            </label>
            <button className="button blue">Save draft</button>
          </form>
        )}
      </div>
      {(!role || managed) && (
        <div className="panel stack">
          <h2>Supporting documents</h2>
          {docs.data?.map((d) =>
            d.state === "clean" ? (
              <a
                className="text-link"
                key={d.id}
                href={"/api/documents/" + d.id}
              >
                {d.filename} →
              </a>
            ) : (
              <p key={d.id}>
                {d.filename} · {d.state}
              </p>
            ),
          )}
          {!docs.data?.length && <p>No supporting documents uploaded.</p>}
          {!role &&
            (process.env.DOCUMENT_SCAN_URL &&
            process.env.DOCUMENT_SCAN_TOKEN ? (
              <form
                className="form"
                method="post"
                action="/api/documents"
                encType="multipart/form-data"
              >
                <input type="hidden" name="id" value={id} />
                <label className="field">
                  PDF, JPEG or PNG, up to 10 MB
                  <input
                    type="file"
                    name="file"
                    accept="application/pdf,image/png,image/jpeg"
                    required
                  />
                </label>
                <button className="button blue">Upload document</button>
              </form>
            ) : (
              <p>Secure uploads are currently unavailable.</p>
            ))}
        </div>
      )}
    </div>
  );
}
