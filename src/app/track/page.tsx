import Link from "next/link";
import { PageIntro } from "@/components/site";
import { Input } from "@/components/intake";
import { sessionDb } from "@/lib/db";
import { claim } from "@/lib/account";
export const metadata = {
  title: "Track Your Request",
  description:
    "Verify your account to view genuine application and shipment progress.",
  robots: { index: false, follow: false },
};
export default async function Track({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; notice?: string }>;
}) {
  const q = await searchParams;
  const db = await sessionDb();
  if (!db)
    return (
      <section className="section">
        <div className="shell stack">
          <h1>Request tracking is temporarily unavailable</h1>
          <p>Keep your reference for when tracking is back online.</p>
          <Link className="text-link" href="/contact">
            Contact the team
          </Link>
        </div>
      </section>
    );
  const user = (await db?.auth.getUser())?.data.user;
  const ref =
    typeof q.reference === "string" ? q.reference.trim().toUpperCase() : "";
  const { data } =
    user && db && /^SDG-[A-F0-9]{24}$/.test(ref)
      ? await db
          .from("enquiries")
          .select("id,reference,updates(stage,note,created_at)")
          .eq("reference", ref)
          .eq("user_id", user.id)
          .maybeSingle()
      : { data: null };
  return (
    <>
      <PageIntro
        label="Request Tracking"
        title="Follow your request."
        description="Sign in with your verified client account, then enter the request reference to view updates linked to your account."
      />
      <section className="section">
        <div className="shell prose stack">
          {!user ? (
            <div className="stack">
              <p>Request details are only shown after you sign in.</p>
              <Link className="button blue" href="/portal">
                Sign in to the client portal
              </Link>
            </div>
          ) : (
            <>
              <form className="form panel">
                <Input
                  field={{ name: "reference", label: "Request reference" }}
                  value={ref}
                />
                <button className="button blue">Check progress</button>
              </form>
              {data ? (
                <div className="panel stack">
                  <h3>{data.reference}</h3>
                  {[...data.updates]
                    .sort((a, b) => b.created_at.localeCompare(a.created_at))
                    .map((u, i) => (
                      <p key={i}>
                        <b>{u.stage}</b> ·{" "}
                        {new Date(u.created_at).toLocaleDateString("en-ZA")}
                        {u.note && " · " + u.note}
                      </p>
                    ))}
                  <Link
                    className="text-link"
                    href={"/portal/requests/" + data.id}
                  >
                    Open request →
                  </Link>
                </div>
              ) : (
                ref && (
                  <form action={claim} className="form panel">
                    <p>
                      No linked request matches this reference. If you submitted
                      it with your verified email, you can link it below.
                    </p>
                    <input type="hidden" name="reference" value={ref} />
                    <input type="hidden" name="tracking" value="yes" />
                    <button className="button blue">Link request</button>
                  </form>
                )
              )}
              {q.notice === "claimed" && (
                <p className="notice">
                  Request linked. Enter the reference again to view its
                  progress.
                </p>
              )}
              {q.notice === "claim-error" && (
                <p className="notice error">The request could not be linked.</p>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
