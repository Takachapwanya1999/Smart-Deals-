export function confirmationPath(type: string | null, flow?: unknown) {
  return type === "recovery" ||
    flow === "recovery" ||
    flow === "PASSWORD_RECOVERY"
    ? "/portal/reset"
    : "/portal";
}

export function authFailure(code?: string, status?: number) {
  if (
    status === 429 ||
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit"
  )
    return "slow-down";
  if (code === "email_not_confirmed") return "confirm-email";
  if (code === "weak_password") return "weak-password";
  if (
    code === "email_address_not_authorized" ||
    code === "smtp_admin_email_not_found"
  )
    return "mail-error";
  if (!status || status >= 500) return "unavailable";
  return "invalid";
}
