import type { Metadata } from "next";
import { ArrowUp } from "lucide-react";
import { company } from "@/lib/catalogue";
import styles from "./policy.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Smart Deals Global handles enquiries, client records and documents, and how to exercise your privacy rights.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: false },
};

const sections = [
  {
    id: "scope",
    title: "Who this policy covers",
    body: (
      <>
        <p>
          {company.name} is responsible for the personal information we collect
          through smartdealsglobal.org and when we provide our services. We
          refer to the company as “we”, “us” or “our” in this policy.
        </p>
        <p>
          This policy covers visitors, prospective and registered clients,
          business partners, suppliers and people whose details we receive as
          part of a request. It applies to our website, client portal and
          communications by email, telephone, WhatsApp and social media.
        </p>
        <p>
          We follow South Africa’s{" "}
          <a href="https://www.gov.za/documents/protection-personal-information-act">
            Protection of Personal Information Act 4 of 2013 (POPIA)
          </a>{" "}
          and other applicable privacy laws. Read this notice alongside any
          terms and service agreements that apply to your request.
        </p>
      </>
    ),
  },
  {
    id: "collection",
    title: "Information we collect",
    body: (
      <>
        <p>
          You can browse the public website without an account. When you make an
          enquiry, we ask for your full name, email address, telephone number,
          country of residence, preferred contact method and the service you
          need. You can add a message.
        </p>
        <p>
          <strong>Keep identity documents out of general enquiry forms.</strong>{" "}
          Never include banking passwords, card security codes or one-time PINs.
          If we need documents, we will explain how to submit them securely.
        </p>
        <h3>Details specific to your service</h3>
        <dl>
          <dt>Immigration &amp; Relocation</dt>
          <dd>
            Destination, visa category and preferred consultation date. Later
            steps may require nationality, date of birth, passport or identity
            details, travel history, permits, employment, education, family or
            financial evidence.
          </dd>
          <dt>Travel &amp; Mobility</dt>
          <dd>
            Departure city and country, destination, travel dates, number of
            travellers, travel class, budget and, when booking, passenger and
            itinerary details.
          </dd>
          <dt>Motor Vehicles</dt>
          <dd>
            Make, model, budget, listing reference, sourcing preferences and,
            where relevant, registration, ownership, import and delivery
            details.
          </dd>
          <dt>Logistics &amp; Clearing</dt>
          <dd>
            Collection and delivery addresses, cargo description, weight,
            dimensions, transport method, delivery dates and customs documents.
          </dd>
          <dt>Import &amp; Export</dt>
          <dd>
            Products, quantities, values, currencies, origin, destination,
            shipping arrangements, documentation needs and supplier or recipient
            details.
          </dd>
        </dl>
        <h3>Account, transaction and technical records</h3>
        <p>
          Where available, our client services may record registration and
          verification details, request references, messages, appointments,
          uploaded files, progress updates and quotation decisions. We may also
          keep invoices, billing details, payment references, proof of payment
          and refund records.
        </p>
        <p>
          Our systems and hosting providers may receive your IP address, browser
          and device details, operating system, referring page, pages requested,
          visit times and security logs. To limit repeated submissions we may
          generate a coded identifier from your IP address or email address.
        </p>
        <h3>Where information comes from</h3>
        <p>
          Most details come directly from you. Where permitted, we may also
          receive relevant information from your authorised representative,
          travel partners, suppliers, carriers or public authorities.
        </p>
        <p>
          If you provide another person’s details, such as a traveller, employee
          or consignee, you must have authority to share them. Please tell them
          about this policy where appropriate. We remain responsible for our own
          legal duties.
        </p>
      </>
    ),
  },
  {
    id: "purposes",
    title: "How we use your information",
    body: (
      <>
        <ul>
          <li>
            Assess your request, contact you, arrange consultations and prepare
            quotations.
          </li>
          <li>
            Coordinate immigration assistance, travel, vehicle sourcing,
            shipping, customs clearance and international trade.
          </li>
          <li>
            Verify account access, review documents and provide request or
            shipment updates.
          </li>
          <li>
            Manage billing, answer support questions, resolve disputes and meet
            legal obligations.
          </li>
          <li>
            Protect accounts, detect fraud, limit spam and improve the website.
          </li>
        </ul>
        <h3>Our legal grounds</h3>
        <p>
          Depending on the purpose, we rely on your informed consent, steps to
          enter into or perform a contract with you, a legal obligation, or the
          protection of your legitimate interests. We may also pursue lawful
          interests of our own or of a third party, such as preventing fraud.
        </p>
        <p>
          You choose whether to make an enquiry. Without required details we may
          be unable to submit an application, verify your identity, give you a
          quote or deliver a service. We will identify any law that requires
          particular information when we request it.
        </p>
        <h3>Service messages and marketing</h3>
        <p>
          Your enquiry consent covers handling your request. It does not
          subscribe you to promotions. We send electronic marketing only with
          appropriate consent or where the law permits it for existing
          customers. You can opt out free of charge using the instructions in a
          message or by contacting us. You may still receive necessary service
          updates.
        </p>
      </>
    ),
  },
  {
    id: "sensitive-information",
    title: "Sensitive information and children",
    body: (
      <>
        <p>
          Some applications may require health records, biometric information or
          criminal history. We will request only what the service requires and
          process this special personal information only with legal
          authorisation and appropriate safeguards.
        </p>
        <p>
          For family travel or relocation involving children under 18, we will
          obtain consent from a parent, guardian or other legally competent
          person where required. Children should not submit information or
          documents independently.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Sharing and international transfers",
    body: (
      <>
        <p>
          We do not sell or rent personal information for other companies’
          marketing. We share relevant details only as needed for a lawful
          purpose. Depending on your request, recipients may include
        </p>
        <ul>
          <li>authorised employees, contractors and technology providers,</li>
          <li>
            embassies, consulates, immigration and customs authorities or
            regulators,
          </li>
          <li>
            airlines, travel agencies, accommodation providers and vehicle
            suppliers or auction houses,
          </li>
          <li>
            freight forwarders, carriers, clearing agents, importers and
            exporters, or
          </li>
          <li>banks, payment providers and professional advisers.</li>
        </ul>
        <p>
          We require appropriate confidentiality and security commitments from
          providers that handle personal information on our behalf.
        </p>
        <h3>Transfers outside South Africa</h3>
        <p>
          A recipient may be in a destination, transit, supplier or shipment
          country. Technology providers may also process information abroad.
          Under section 72 of POPIA we need a permitted basis for each transfer.
          This may be adequate protection under law or a binding agreement,
          informed consent, or a transfer necessary for a qualifying contract.
        </p>
        <p>
          Where required, we will explain the destination, recipient and level
          of protection before transferring your information.
        </p>
        <p className={styles.pending}>
          Hosting countries and transfer safeguards are awaiting confirmation.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and online services",
    body: (
      <>
        <p>
          Essential cookies support sign-in, session security and restricted
          areas. Blocking them in your browser may prevent you from using the
          client portal.
        </p>
        <p>
          Where we offer Google Analytics, you can allow or decline it under
          <strong> Cookie preferences</strong>. Analytics loads only if you opt
          in. Your browser stores your choice locally until you change it or
          clear site data. You can withdraw permission there and remove existing
          cookies through your browser settings.
        </p>
        <h3>Service providers</h3>
        <p>
          Hostinger provides our website infrastructure. Depending on which
          features are available, we may use Supabase for accounts, data and
          document storage, Cloudflare Turnstile for spam protection, Resend for
          service emails and a document scanning provider to check files before
          storage.
        </p>
        <p>
          Embedded Google Maps, WhatsApp and links to government, supplier or
          social media sites may involve separate privacy practices. Check the
          provider’s notice before sharing details directly. We remain
          responsible for information we disclose under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security and retention",
    body: (
      <>
        <p>
          Our website uses HTTPS. Where client accounts and document uploads are
          available, measures may include email verification, staff access
          controls, private storage, malware checks and restricted downloads.
          Sign in with your verified account to track a linked request.
        </p>
        <p>
          Keep your password and reference numbers private. Contact us promptly
          if you suspect unauthorised access. No online system can guarantee
          complete security.
        </p>
        <h3>Security incidents</h3>
        <p>
          If we reasonably believe an unauthorised person has accessed or
          obtained personal information, we will investigate and contain the
          incident. Where required, we will notify the Information Regulator and
          affected people as soon as reasonably possible, subject to lawful
          delays, and explain steps they can take to protect themselves.
        </p>
        <h3>How long we keep records</h3>
        <p>
          Retention depends on the record, the service, our contractual and
          legal obligations and any disputes. Once we have no lawful reason to
          keep a record, we will securely delete, destroy or de-identify it as
          soon as reasonably practicable. This includes arrangements for
          archived copies, backups and records held by our providers.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights and choices",
    body: (
      <>
        <p>Subject to applicable law, you can ask us to</p>
        <ul>
          <li>
            confirm whether we hold information about you and provide access to
            it,
          </li>
          <li>correct inaccurate, incomplete or outdated details,</li>
          <li>
            delete, destroy or restrict the use of information where the law
            allows, or
          </li>
          <li>
            consider an objection to processing or a challenge to a qualifying
            automated decision.
          </li>
        </ul>
        <p>
          You can object to direct marketing and withdraw consent at any time.
          Withdrawal does not affect earlier lawful processing. You can also
          complain to the regulator or seek legal remedies.
        </p>
        <h3>How to make a request</h3>
        <p>
          Tell our Information Officer which records or service your request
          concerns and what you would like us to do. We may ask for reasonable
          proof of identity before sharing or changing information.
        </p>
        <address>
          <strong>{company.name}</strong>
          <span className={styles.pending}>
            Information Officer, registration number, physical address and
            telephone number are awaiting confirmation.
          </span>
          <span className={styles.pending}>
            Proposed privacy mailbox, pending verification —
            privacy@smartdealsglobal.org
          </span>
        </address>
        <h3>Complaints</h3>
        <p>
          You may complain directly to South Africa’s Information Regulator
          without contacting us first. Use the{" "}
          <a href="https://eservices.inforegulator.org.za/services.aspx">
            POPIA complaints service
          </a>
          , call <a href="tel:+27100235200">010 023 5200</a> or email{" "}
          <a href="mailto:enquiries@inforegulator.org.za">
            enquiries@inforegulator.org.za
          </a>{" "}
          for assistance.
        </p>
        <h3>Changes to this policy</h3>
        <p>
          We will publish updates here with the effective date. We will give
          appropriate notice of significant changes and seek further consent
          where required.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <article className={styles.policy} id="privacy-policy">
      <header className={styles.intro}>
        <div className={`shell ${styles.inner}`}>
          <h1>Privacy Policy</h1>
          <p>
            How Smart Deals Global handles your enquiries, documents and account
            details, and how you can exercise your privacy rights.
          </p>
          <div className={styles.version}>
            <strong>Draft for review</strong>
            <time dateTime="2026-12-14">14 December 2026</time>
          </div>
        </div>
      </header>
      <div className={`shell ${styles.inner} ${styles.layout}`}>
        <nav className={styles.contents} aria-label="Privacy policy sections">
          <strong>On this page</strong>
          <ul>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.copy}>
          {sections.map(({ id, title, body }) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id} tabIndex={-1}>
                {title}
              </h2>
              {body}
            </section>
          ))}
          <a className={styles.top} href="#privacy-policy">
            Back to top <ArrowUp aria-hidden size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}
