import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
import { services } from "@/lib/catalogue";
import { serviceImages } from "@/lib/service-images";
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  return service
    ? {
        title: service.name,
        description: service.description,
        alternates: { canonical: "/services/" + slug },
      }
    : {};
}
export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
  const portrait = s.id === "immigration" || s.id === "travel";
  return (
    <>
      <PageIntro label={s.name} title={s.title} description={s.description} />
      <section className="section">
        <div className="shell split" style={{ alignItems: "start" }}>
          <div className="stack">
            <Image
              {...serviceImages[s.id]}
              width={portrait ? 1024 : 800}
              height={s.id === "immigration" ? 1280 : portrait ? 1024 : 400}
              sizes="(max-width: 650px) 95vw, (max-width: 1415px) 46vw, 640px"
              style={{
                width: "100%",
                height: portrait ? "auto" : 260,
                maxHeight: portrait ? 560 : undefined,
                objectFit: portrait ? "contain" : "cover",
                borderRadius: 12,
              }}
            />
            <h2>Discuss your requirements</h2>
            <ul className="stack">
              {s.offerings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {s.id === "immigration" && (
              <>
                <p className="notice">
                  Visa decisions are made by the relevant immigration
                  authorities. Approval cannot be guaranteed. Please avoid
                  sharing identity records through this form.
                </p>
                <Link className="text-link" href="/portal">
                  Client documents and application progress →
                </Link>
              </>
            )}
            {s.id === "vehicles" && (
              <Link className="text-link" href="/vehicles">
                Browse vehicle listings →
              </Link>
            )}
            {s.id === "logistics" && (
              <Link className="text-link" href="/track">
                Track a shipment →
              </Link>
            )}
            {(s.id === "trade" || s.id === "immigration") && (
              <Link className="text-link" href="/insights">
                Read checklists and guidance →
              </Link>
            )}
          </div>
          <div className="stack">
            <h2>Request a consultation or quote</h2>
            <Intake initial={s.id} />
          </div>
        </div>
      </section>
    </>
  );
}
