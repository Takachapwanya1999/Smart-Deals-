import { redirect, notFound } from "next/navigation";
import { z } from "zod";
import { PageIntro } from "@/components/site";
import { RequestDetail } from "@/components/request";
import { sessionDb } from "@/lib/db";
export const metadata = { title: "Your Request", robots: { index: false } };
export default async function RequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await sessionDb();
  const user = (await db?.auth.getUser())?.data.user;
  if (!user) redirect("/portal");
  return (
    <>
      <PageIntro label="Client Portal" title="Request details." />
      <section className="section">
        <div className="shell">
          <RequestDetail
            id={id}
            userId={user.id}
            notice={(await searchParams).notice}
          />
        </div>
      </section>
    </>
  );
}
