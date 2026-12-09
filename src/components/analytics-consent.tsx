"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
const storageKey = "smart-deals-analytics";
export function AnalyticsConsent({ id }: { id?: string }) {
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setChoice(localStorage.getItem(storageKey));
  }, []);
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || choice === undefined) return null;
  function choose(value: string) {
    localStorage.setItem(storageKey, value);
    if (choice === "allow" && value !== "allow") {
      location.reload();
      return;
    }
    setChoice(value);
    setOpen(false);
  }
  return (
    <>
      <div className="shell cookie-preferences">
        <button type="button" onClick={() => setOpen(!open)}>
          Cookie preferences
        </button>
        {(open || choice === null) && (
          <div className="notice" role="region" aria-label="Analytics cookies">
            <p>
              Allow optional analytics cookies to help us understand how people
              use this website?
            </p>
            <div className="actions">
              <button className="button blue" onClick={() => choose("allow")}>
                Allow analytics
              </button>
              <button className="button blue" onClick={() => choose("deny")}>
                Decline analytics
              </button>
            </div>
          </div>
        )}
      </div>
      {choice === "allow" && (
        <>
          <Script src={"https://www.googletagmanager.com/gtag/js?id=" + id} />
          <Script id="analytics-settings">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(id)},{allow_google_signals:false,allow_ad_personalization_signals:false});`}</Script>
        </>
      )}
    </>
  );
}
