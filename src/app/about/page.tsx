import Image from "next/image";
import { PageIntro, ServiceCards } from "@/components/site";
import { brandImage } from "@/lib/brand";
export const metadata = {
  title: "About Us",
  description:
    "Learn about Smart Deals Global’s mission, vision and five business divisions.",
  alternates: { canonical: "/about" },
};
export default function About() {
  const image = brandImage();
  return (
    <>
      <PageIntro
        label="About Us"
        title="One company. Five connected divisions."
        description="Smart Deals Global (Pty) Ltd helps individuals and businesses navigate international mobility, transportation and trade."
      />
      <section className="section">
        <div className="shell split">
          <article className="stack">
            <h2>Our mission</h2>
            <p>
              To simplify international mobility, transportation and trade
              through professional, accessible and integrated business
              solutions.
            </p>
            <h2>Our vision</h2>
            <p>
              To become a trusted international business solutions provider
              connecting people, goods and opportunities across borders.
            </p>
            <h2>Our values</h2>
            <p>
              Integrity, professionalism, transparency, accountability,
              innovation and customer satisfaction.
            </p>
            <h2>Our commitment</h2>
            <p>
              We aim to communicate clearly, explain each step and handle client
              information responsibly.
            </p>
          </article>
          {image && (
            <Image
              src={image}
              width={1536}
              height={1024}
              alt="Original Smart Deals Global company logo with its five business divisions"
            />
          )}
        </div>
      </section>
      <section className="section soft">
        <div className="shell">
          <div className="section-head">
            <h2>Our business divisions</h2>
          </div>
          <ServiceCards />
        </div>
      </section>
    </>
  );
}
