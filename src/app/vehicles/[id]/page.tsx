import { detailGraph, publicMetadata } from "@/lib/discovery";
import { StructuredData } from "@/components/structured-data";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site";
import { VehicleCards, VehiclePhoto } from "@/components/vehicles";
import {
  currency,
  listVehicles,
  publicDb,
  readSettings,
  type Vehicle,
} from "@/lib/db";
const getVehicle = cache(async function getVehicle(id: string) {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const { data } =
    (await publicDb()
      ?.from("vehicles")
      .select("*")
      .eq("published", true)
      .eq("id", id)
      .maybeSingle()) ?? {};
  return data as Vehicle | null;
});
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const v = await getVehicle(id);
  return v
    ? publicMetadata("/vehicles/" + id, [v.year, v.make, v.model].join(" "),
       [v.transmission,v.fuel,v.mileage.toLocaleString("en-ZA")+" km",v.availability,currency(v.price,v.currency)].join(" · "))
    : {};
}
export default async function VehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const v = await getVehicle(id);
  if (!v) notFound();
  const [related, s] = await Promise.all([
    listVehicles(3, { make: v.make, exclude: id }),
    readSettings(),
  ]);
  return (
    <>
      <StructuredData graph={detailGraph("Vehicle marketplace",[v.year,v.make,v.model].join(" "),"/vehicles/"+id,{
        "@type":"Vehicle",brand:{"@type":"Brand",name:v.make},model:v.model, fuelType:v.fuel,vehicleTransmission:v.transmission, mileageFromOdometer:{"@type":"QuantitativeValue",value:v.mileage,unitCode:"KMT"}
      })} />
      <PageIntro
        label={v.availability}
        title={v.year + " " + v.make + " " + v.model}
        description={currency(v.price, v.currency)}
      />
      <section className="section" data-public-page="">
        <div className="shell stack">
          <div className="split">
            <div className="stack">
              {(v.images.length ? v.images : [undefined]).map((src, i) => (
                <VehiclePhoto
                  key={i}
                  src={src}
                  alt={v.make + " " + v.model + " photo " + (i + 1)}
                />
              ))}
            </div>
            <div className="panel stack">
              <h2>Specifications</h2>
              <p>
                {v.mileage.toLocaleString("en-ZA")} km · {v.transmission} ·{" "}
                {v.fuel}
              </p>
              <p>Condition: {v.condition}</p>
              <p>Country of origin: {v.origin}</p>
              <p style={{ whiteSpace: "pre-wrap" }}>{v.specifications}</p>
              <div className="actions">
                <Link
                  className="button blue"
                  href={"/quote?division=vehicles&vehicle=" + id}
                >
                  Request a Quote
                </Link>
                {s.whatsapp && (
                  <a
                    className="button"
                    href={
                      "https://wa.me/" +
                      s.whatsapp.replace(/\D/g, "") +
                      "?text=" +
                      encodeURIComponent(
                        "Enquiry about " +
                          v.make +
                          " " +
                          v.model +
                          " (" +
                          id +
                          ")",
                      )
                    }
                  >
                    WhatsApp enquiry
                  </a>
                )}
              </div>
            </div>
          </div>
          {related && related.length > 0 && (
            <>
              <h2>Related vehicles</h2>
              <VehicleCards vehicles={related} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
