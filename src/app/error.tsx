"use client";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <section className="section">
      <div className="shell stack">
        <h2>This page could not load.</h2>
        <button className="button blue" onClick={reset}>
          Try again
        </button>
      </div>
    </section>
  );
}
