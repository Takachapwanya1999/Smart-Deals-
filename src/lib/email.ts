import "server-only";
export async function sendEmail(
  to: string,
  subject: string,
  message: string,
  key: string,
  attachment?: { filename: string; content: string },
) {
  const apiKey = process.env.RESEND_API_KEY,
    from = process.env.NOTIFICATION_FROM;
  if (!apiKey || !from) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": key,
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text: message,
        attachments: attachment ? [attachment] : undefined,
      }),
      signal: AbortSignal.timeout(6500),
    });
    return response.ok;
  } catch {
    return false;
  }
}
