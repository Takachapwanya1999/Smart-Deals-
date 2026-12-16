import { sessionDb, turnstileSiteKey } from "@/lib/db";
import { Intake } from "./intake";

export async function EnquiryForm({
  initial,
  vehicle,
}: {
  initial?: string;
  vehicle?: string;
}) {
  const db = await sessionDb();
  const user = (await db?.auth.getUser())?.data.user;
  const profile =
    db && user?.email_confirmed_at
      ? (
          await db
            .from("profiles")
            .select("full_name,phone")
            .eq("user_id", user.id)
            .maybeSingle()
        ).data
      : null;
  return (
    <Intake
      initial={initial}
      vehicle={vehicle}
      captcha={turnstileSiteKey()}
      email={user?.email_confirmed_at ? user.email : undefined}
      fullName={profile?.full_name}
      phone={profile?.phone}
    />
  );
}
