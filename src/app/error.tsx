"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="section">
      <div className="shell prose stack" role="alert">
        <h1>We couldn’t load this page</h1>
        <p>Try again or return to the service directory.</p>
        <div className="actions">
          <button className="button blue" onClick={() => retry()}>
            Try again
          </button>
          <Link href="/services" className="button outline">
            Explore services
          </Link>
        </div>
      </div>
    </section>
  );
}
