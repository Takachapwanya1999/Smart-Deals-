import { absolute, detailGraph, organisationId, publicMetadata } from "@/lib/discovery";
import { StructuredData } from "@/components/structured-data";
import { cache } from "react";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site";
import { publicDb } from "@/lib/db";
const article = cache(async function article(slug: string) {
  const { data } =
    (await publicDb()
      ?.from("content")
      .select("title,body")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle()) ?? {};
  return data;
});
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await article(slug);
  return item
    ? publicMetadata("/insights/" + slug,item.title,item.body.replace(/\s+/g," ").slice(0,155))
    : {};
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await article(slug);
  if (!item) notFound();
  return (
    <>
      <StructuredData graph={detailGraph("Guides",item.title,"/insights/"+slug,{
        "@type":"Article", headline:item.title, mainEntityOfPage:absolute("/insights/"+slug),publisher:{"@id":organisationId}
      })} />
      <PageIntro label="Insights & Resources" title={item.title} />
      <section className="section" data-public-page="">
        <div className="shell prose" style={{ whiteSpace: "pre-wrap" }}>
          {item.body}
        </div>
      </section>
    </>
  );
}
