type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
  }>;
};

let resendClientPromise: Promise<import("resend").Resend> | null = null;

async function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;

  if (!resendClientPromise) {
    resendClientPromise = (async () => {
      const { Resend } = await import("resend");
      return new Resend(apiKey);
    })();
  }

  return await resendClientPromise;
}

/** Vraća da li je servis prihvatio mejl. */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const resend = await getResendClient();
  const from = process.env.RESEND_FROM;

  if (!resend || !from) {
    console.warn(
      "[Email] Email nije poslat - nedostaje RESEND_API_KEY ili RESEND_FROM"
    );
    return false;
  }

  try {
    const { error } = await resend.emails.send({
      from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      attachments: payload.attachments,
    });
    // Resend greške vraća u odgovoru, ne baca ih
    if (error) {
      console.error("[Email] Resend je odbio mejl:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[Email] Greška pri slanju emaila:", error);
    throw error; // Baci grešku da bi se znalo da email nije poslat
  }
}
