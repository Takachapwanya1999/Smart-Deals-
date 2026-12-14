import styles from "./login.module.css";
import Link from "next/link";
import { PageIntro } from "@/components/site";
import { Input } from "@/components/intake";
import { sessionDb } from "@/lib/db";
import { authenticate, claim, saveProfile, signOut } from "@/lib/account";
export const metadata = {
  title: "Client Portal",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  unavailable: "Client accounts are currently unavailable.",
  invalid:
    "Check your details and try again. Passwords must contain 12–72 characters.",
  reset: "If the email belongs to an account, a reset link will be sent.",
  signup: "Check your email for your account confirmation link.",
  "signup-error": "The account could not be created. Please try again.",
  "auth-link": "This link is invalid or has expired.",
  password: "Your password was updated.",
  profile: "Your details were saved.",
  claimed: "The enquiry has been linked to your account.",
  "claim-error":
    "The enquiry could not be linked. Check the reference and sign in with the verified email used on the enquiry.",
};
function Notice({ notice }: { notice?: string }) {
  return notice && messages[notice] ? (
    <p className="notice" role="status">
      {messages[notice]}
    </p>
  ) : null;
}
export default async function Portal({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const db = await sessionDb();
  const user = (await db?.auth.getUser())?.data.user;
  const { notice } = await searchParams;

  if (!user && db) {
    return (
      <section className={styles.scene}>
        <div className={`shell ${styles.layout}`}>
          <div className={styles.intro}>
            <p>Client Portal</p>
            <h1>Access your client account.</h1>
          </div>
          <div className={styles.glass}>
            <Notice notice={notice} />
            <form action={authenticate} className="form">
              <h2>Sign in or create an account</h2>
              <Input field={{ name: "email", label: "Email", type: "email" }} />
              <Input
                field={{
                  name: "password",
                  label: "Password (at least 12 characters)",
                  type: "password",
                }}
              />
              <div className="actions">
                <button name="intent" value="signin" className="button blue">
                  Sign in
                </button>
                <button name="intent" value="signup" className="button">
                  Create account
                </button>
              </div>
            </form>
            <details>
              <summary>Forgot your password?</summary>
              <form action={authenticate} className="form">
                <Input
                  field={{ name: "email", label: "Email", type: "email" }}
                />
                <button name="intent" value="reset" className="button blue">
                  Send reset link
                </button>
              </form>
            </details>
          </div>
        </div>
      </section>
    );
  }
  return (
    <>
      <PageIntro
        label="Client Portal"
        title={
          user ? "Your Smart Deals workspace." : "Access your client account."
        }
      />
      <section className="section">
        <div className="shell stack">
          <Notice notice={notice} />
          {!user ? (
            <p className="notice">
              Client accounts are currently unavailable.{" "}
              <Link href="/contact" className="text-link">
                Contact the team
              </Link>
            </p>
          ) : (
            <Workspace userId={user.id} email={user.email ?? ""} />
          )}
        </div>
      </section>
    </>
  );
}
async function Workspace({ userId, email }: { userId: string; email: string }) {
  const db = (await sessionDb())!;
  const [profile, requests, staff] = await Promise.all([
    db
      .from("profiles")
      .select("full_name,phone")
      .eq("user_id", userId)
      .maybeSingle(),
    db
      .from("enquiries")
      .select("id,reference,division,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    db.from("staff").select("role").eq("user_id", userId).maybeSingle(),
  ]);
  return (
    <>
      <div className="actions">
        <Link className="button blue" href="/quote">
          Request a service
        </Link>
        {staff.data && (
          <Link className="button" href="/admin">
            Administration
          </Link>
        )}
        <form action={signOut}>
          <button className="button">Sign out</button>
        </form>
      </div>
      <div className="split" style={{ alignItems: "start" }}>
        <div className="stack">
          <h2>Your enquiries</h2>
          {requests.error ? (
            <p className="notice error">Enquiries could not be loaded.</p>
          ) : requests.data?.length ? (
            requests.data.map((item) => (
              <Link
                className="panel stack"
                key={item.id}
                href={"/portal/requests/" + item.id}
              >
                <strong>{item.reference}</strong>
                <span>
                  {item.division} ·{" "}
                  {new Date(item.created_at).toLocaleDateString("en-ZA")}
                </span>
              </Link>
            ))
          ) : (
            <p className="empty">You have no linked enquiries.</p>
          )}
          <form action={claim} className="form panel">
            <h3>Link an existing enquiry</h3>
            <Input field={{ name: "reference", label: "Enquiry reference" }} />
            <button className="button blue">Link enquiry</button>
          </form>
        </div>
        <form action={saveProfile} className="form panel">
          <h2>Personal details</h2>
          <p>{email}</p>
          <Input
            field={{ name: "name", label: "Full name" }}
            value={profile.data?.full_name}
          />
          <Input
            field={{
              name: "phone",
              label: "Telephone number",
              type: "tel",
              optional: true,
            }}
            value={profile.data?.phone}
          />
          <button className="button blue">Save details</button>
        </form>
      </div>
    </>
  );
}
