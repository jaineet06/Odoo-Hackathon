/**
 * Brevo (Sendinblue) transactional email — failures are logged only.
 */
export async function sendEmail(to, subject, htmlContent) {
  if (!to || !subject || !htmlContent) {
    return;
  }
  if (!process.env.BREVO_API_KEY) {
    console.warn("[email] BREVO_API_KEY is not set; skipping send");
    return;
  }

  try {
    const brevo = await import("@getbrevo/brevo");
    const api = new brevo.TransactionalEmailsApi();
    api.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);

    const senderEmail = process.env.BREVO_SENDER_EMAIL || "noreply@traveloop.app";
    const senderName = process.env.BREVO_SENDER_NAME || "Traveloop";

    await api.sendTransacEmail({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to }],
      subject,
      htmlContent,
    });
  } catch (err) {
    console.error("[email] Brevo send failed:", err?.message || err);
  }
}
