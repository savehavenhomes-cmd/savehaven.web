import "server-only";

type BookingEmail = {
  to: string;
  subject: string;
  text: string;
};

export async function sendBookingEmail(email: BookingEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    return "Email notifications are not configured.";
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, ...email }),
    });
  } catch (error) {
    console.error(
      "Booking email delivery failed",
      error instanceof Error ? error.message : "Network request failed",
    );
    return "The booking was saved, but an email notification could not be sent.";
  }

  if (!response.ok) {
    console.error("Booking email delivery failed", {
      status: response.status,
    });
    return "The booking was saved, but an email notification could not be sent.";
  }

  return null;
}
