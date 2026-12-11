import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
export const metadata = {
  title: "Start an Enquiry",
  description:
    "Tell Smart Deals Global what you need help with and share the details for your service enquiry.",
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
        label="Service Enquiry"
        title="Tell us what you need help with."
        description="Choose the closest service division and share the details requested in the form. The team can use them to understand your enquiry and discuss what comes next."
      />
      <section className="section">
        <div className="shell prose">
          <Intake initial={division} vehicle={vehicle} />
        </div>
      </section>
    </>
  );
}
