import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site";
import { publicDb } from "@/lib/db";
async function article(slug: string) {
  const { data } =
    (await publicDb()
      ?.from("content")
      .select("title,body")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle()) ?? {};
  return data;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await article(slug);
  return item
    ? {
        title: item.title,
        description: item.body.slice(0, 155),
        alternates: { canonical: "/insights/" + slug },
      }
    : {};
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const item = await article((await params).slug);
  if (!item) notFound();
  return (
    <>
      <PageIntro label="Insights & Resources" title={item.title} />
      <section className="section">
        <div className="shell prose" style={{ whiteSpace: "pre-wrap" }}>
          {item.body}
        </div>
      </section>
    </>
  );
}
