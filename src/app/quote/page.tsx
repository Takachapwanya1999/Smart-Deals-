import { publicMetadata } from "@/lib/discovery";
import { intakeAvailable } from "@/lib/db";
import { EnquiryOptions } from "@/components/enquiry-options";
import { PageIntro } from "@/components/site";
import { EnquiryForm } from "@/components/enquiry-form";
export const metadata = publicMetadata(
  "/quote",
  "Start a Service Enquiry",
  "Tell Smart Deals Global what you need help with and share the details for your service enquiry.",
);
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; vehicle?: string }>;
}) {
  const params = await searchParams;
  const division = typeof params.division === "string" ? params.division : "";
  const vehicle =
    typeof params.vehicle === "string" ? params.vehicle.slice(0, 180) : "";
  const online = intakeAvailable();
  return (
    <>
      <PageIntro
        label="Service Enquiry"
        title="Start an enquiry"
        description={
          online
            ? "Select a service and tell us about your plans. All fields are required unless marked optional."
            : undefined
        }
      />
      <section className="section" data-public-page="">
        <div className="shell prose">
          {online ? (
            <EnquiryForm initial={division} vehicle={vehicle} />
          ) : (
            <EnquiryOptions division={division} vehicle={vehicle} />
          )}
        </div>
      </section>
    </>
  );
}
