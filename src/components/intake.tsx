"use client";
import { useId, useState, useRef, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { services, type Field } from "@/lib/catalogue";

export function Input({ field, value }: { field: Field; value?: string }) {
  const listId = useId();
  return (
    <label className="field">
      {field.label}
      {field.optional && " (optional)"}
      {field.options ? (
        <select
          name={field.name}
          defaultValue={value ?? ""}
          required={!field.optional}
        >
          <option value="">Select an option</option>
          {field.options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : (
        <input
          list={field.suggestions ? listId : undefined}
          name={field.name}
          type={field.type ?? "text"}
          defaultValue={value}
          autoComplete={
            field.name === "fullName"
              ? "name"
              : field.name === "email"
                ? "email"
                : field.name === "phone"
                  ? "tel"
                  : field.name === "country"
                    ? "country-name"
                    : undefined
          }
          maxLength={
            field.name === "phone"
              ? 30
              : field.name === "email"
                ? 254
                : ["country", "fullName"].includes(field.name)
                  ? 180
                  : 600
          }
          required={!field.optional}
          step={
            field.type === "number"
              ? field.name === "travellers"
                ? "1"
                : "any"
              : undefined
          }
          min={field.type === "number" ? "0.01" : undefined}
        />
      )}
      {field.suggestions && (
        <datalist id={listId}>
          {field.suggestions.map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      )}
    </label>
  );
}
type Verification = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: string;
      callback: () => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};
function verification() {
  return (window as Window & { turnstile?: Verification }).turnstile;
}

export function Intake({
  captcha,
  email,
  fullName,
  phone,
  initial = "",
  vehicle = "",
}: {
  captcha?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  initial?: string;
  vehicle?: string;
}) {
  const [division, setDivision] = useState(
    services.some((s) => s.id === initial) || initial === "general"
      ? initial
      : "",
  );
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    reference?: string;
    linked?: boolean;
    error?: string;
  }>({});
  const service = services.find((s) => s.id === division);
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [check, setCheck] = useState<"waiting" | "passed" | "failed">(
    "waiting",
  );
  useEffect(() => {
    const widget = verification();
    if (!captcha || !ready || !widget || !container.current || result.reference)
      return;
    const id = widget.render(container.current, {
      sitekey: captcha,
      action: "enquiry",
      size: "flexible",
      callback: () => setCheck("passed"),
      "expired-callback": () => setCheck("waiting"),
      "error-callback": () => setCheck("failed"),
    });
    return () => widget.remove(id);
  }, [captcha, ready, attempt, result.reference]);

  function retryVerification() {
    setCheck("waiting");
    setAttempt((n) => n + 1);
  }
  return (
    <form
      className="form panel"
      method="post"
      action="/api/enquiries"
      aria-busy={busy}
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy || (captcha && check !== "passed")) return;
        const form = new FormData(event.currentTarget);
        const value = (key: string) => String(form.get(key) ?? "");
        setBusy(true);
        setResult({});
        try {
          const response = await fetch("/api/enquiries", {
            method: "POST",
            signal: AbortSignal.timeout(30000),
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: value("fullName"),
              email: value("email"),
              phone: value("phone"),
              country: value("country"),
              division,
              method: value("method"),
              notes: value("notes"),
              consent: form.has("consent"),
              website: value("website"),
              captcha: value("cf-turnstile-response"),
              details: Object.fromEntries(
                (service?.fields ?? []).map((f) => [f.name, value(f.name)]),
              ),
            }),
          });
          const result = await response.json();
          if (!result?.error && !result?.reference)
            throw new Error("Missing enquiry result");
          setResult(result);
          if (!response.ok && captcha) retryVerification();
        } catch {
          if (captcha) retryVerification();
          setResult({
            error:
              "We couldn’t confirm submission. Check for a confirmation email before trying again.",
          });
        } finally {
          setBusy(false);
        }
      }}
    >
      {result.reference ? (
        <div className="notice" role="status">
          <b>Enquiry received</b>
          <p>
            Your reference is <strong>{result.reference}</strong>. Keep it for
            your records.
          </p>
          <Link className="text-link" href="/portal">
            {result.linked
              ? "View your enquiries"
              : "Sign in to link this enquiry"}{" "}
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <>
          <label className="field">
            Business division
            <select
              name="division"
              required
              value={division}
              disabled={busy}
              onChange={(event) => {
                setDivision(event.target.value);
                setResult({});
              }}
            >
              <option value="">Choose a division</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
              <option value="general">General enquiry</option>
            </select>
          </label>
          <div className="fields">
            <Input
              value={fullName}
              field={{ name: "fullName", label: "Full name" }}
            />
            <Input
              value={email}
              field={{ name: "email", label: "Email address", type: "email" }}
            />
            <Input
              value={phone}
              field={{ name: "phone", label: "Telephone number", type: "tel" }}
            />
            <Input field={{ name: "country", label: "Country of residence" }} />
          </div>
          {service && (
            <div className="fields" key={service.id}>
              {service.fields.map((field) => (
                <Input
                  key={field.name}
                  field={field}
                  value={field.name === "vehicle" ? vehicle : undefined}
                />
              ))}
            </div>
          )}
          <Input
            field={{
              name: "method",
              label: "Preferred contact method",
              options: ["Email", "Telephone", "WhatsApp"],
            }}
          />
          <label className="field">
            Additional information (optional)
            <textarea name="notes" maxLength={3000} />
          </label>
          <label className="hp" aria-hidden="true">
            Leave blank
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <div className="enquiry-privacy">
            <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
              Privacy Policy <span>(opens in a new tab)</span>
            </a>
            <label className="check">
              <input type="checkbox" name="consent" required />
              <span>
                I have read the Privacy Policy and consent to Smart Deals Global
                (Pty) Ltd using my personal information to assess, respond to
                and manage this enquiry.
              </span>
            </label>
          </div>
          {captcha && (
            <>
              <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="afterInteractive"
                onReady={() => setReady(true)}
                onError={() => setCheck("failed")}
              />
              <div ref={container} />
              {check === "failed" && (
                <div role="alert" className="notice error">
                  Verification could not load.{" "}
                  {ready ? (
                    <button
                      type="button"
                      className="text-link"
                      onClick={retryVerification}
                    >
                      Retry verification
                    </button>
                  ) : (
                    "Reload the page to try again."
                  )}{" "}
                  <Link className="text-link" href="/contact">
                    Contact the team
                  </Link>
                </div>
              )}
            </>
          )}
          {result.error && (
            <div role="alert" className="notice error">
              {result.error}
            </div>
          )}
          <div>
            <Button disabled={busy || (!!captcha && check !== "passed")}>
              {busy
                ? "Submitting…"
                : captcha && check !== "passed"
                  ? "Awaiting verification"
                  : "Submit enquiry"}{" "}
              <ArrowRight size={16} />
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
