// Evaluate on the server. Pass only the resulting boolean to the UI.
export function canAcceptEnquiries(env: {
  url?: string;
  serviceKey?: string;
  rateSecret?: string;
  siteKey?: string;
  captchaSecret?: string;
  production: boolean;
}) {
  const hasVerification = Boolean(env.siteKey && env.captchaSecret);
  const localWithoutVerification =
    !env.production && !env.siteKey && !env.captchaSecret;
  return Boolean(
    env.url &&
    env.serviceKey &&
    env.rateSecret &&
    (hasVerification || localWithoutVerification),
  );
}
