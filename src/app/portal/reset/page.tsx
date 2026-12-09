import { PageIntro } from "@/components/site";
import { Input } from "@/components/intake";
import { resetPassword } from "@/lib/account";
import { sessionDb } from "@/lib/db";
import { redirect } from "next/navigation";
export const metadata = { title: "Reset Password", robots: { index: false } };
export default async function Reset({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const db = await sessionDb();
  if (!(await db?.auth.getUser())?.data.user)
    redirect("/portal?notice=auth-link");
  return (
    <>
      <PageIntro label="Client Portal" title="Set a new password." />
      <section className="section">
        <div className="shell prose">
          <form action={resetPassword} className="panel form">
            {(await searchParams).notice && (
              <p className="notice error" role="alert">
                Use a password with 12–72 characters.
              </p>
            )}
            <Input
              field={{
                name: "password",
                label: "New password",
                type: "password",
              }}
            />
            <button className="button blue">Update password</button>
          </form>
        </div>
      </section>
    </>
  );
}
