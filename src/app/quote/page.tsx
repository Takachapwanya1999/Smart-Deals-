import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
export const metadata = {
  title: "Request a Quote",
  description:
    "Request a personalised quote or consultation from Smart Deals Global.",
  alternates: { canonical: "/quote" },
};
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; vehicle?: string }>;
}) {
  const { division, vehicle } = await searchParams;
  return (
    <>
      <PageIntro
        label="Quotations & Consultations"
        title="Tell us what you need."
        description="Choose a division and share the details we need to prepare for your consultation."
      />
      <section className="section">
        <div className="shell prose">
          <Intake initial={division} vehicle={vehicle} />
        </div>
      </section>
    </>
  );
}
