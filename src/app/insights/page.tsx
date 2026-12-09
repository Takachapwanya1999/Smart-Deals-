import Link from "next/link";
import { PageIntro } from "@/components/site";
import { publicDb } from "@/lib/db";
export const metadata = {
  title: "Insights & Resources",
  description:
    "Find Smart Deals Global checklists, guides and published policies.",
  alternates: { canonical: "/insights" },
};
export default async function Insights() {
  const { data } =
    (await publicDb()
      ?.from("content")
      .select("slug,title")
      .eq("published", true)
      .order("title")) ?? {};
  return (
    <>
      <PageIntro label="Insights & Resources" title="Plan your next move." />
      <section className="section">
        <div className="shell stack prose">
          <article className="panel stack">
            <h2>Relocation document checklist</h2>
            <p>
              Start with your destination authority’s official checklist. Check
              passport validity, dates and names, and confirm whether certified
              copies or translations are required. Keep sensitive records for
              verified secure submission.
            </p>
          </article>
          <article className="panel stack">
            <h2>Preparing an import or export enquiry</h2>
            <p>
              Identify the goods, origin and destination. Gather the commercial
              invoice and packing details if available. Confirm product
              restrictions, permits, classification and duties with the relevant
              authority or qualified customs representative before shipping.
            </p>
          </article>
          {data?.map((row) => (
            <Link
              className="text-link"
              key={row.slug}
              href={"/insights/" + row.slug}
            >
              {row.title} →
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
