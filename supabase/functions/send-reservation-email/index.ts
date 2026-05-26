const RESEND_API_URL = "https://api.resend.com/emails";
const FROM_EMAIL = Deno.env.get("RESERVATION_FROM_EMAIL") || "Pimm Cafe <onboarding@resend.dev>";
const TO_EMAIL = Deno.env.get("RESERVATION_TO_EMAIL") || "ronberisha006@gmail.com";
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

type Reservation = {
  tableId: number;
  date: string;
  time: string;
  name: string;
  email?: string;
  phone: string;
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders() });
  }

  if (!RESEND_API_KEY) {
    return jsonResponse({ error: "Missing RESEND_API_KEY" }, 500);
  }

  try {
    const reservation = await request.json() as Reservation;
    const validationError = validateReservation(reservation);

    if (validationError) {
      return jsonResponse({ error: validationError }, 400);
    }

    const table = escapeHtml(String(reservation.tableId));
    const date = escapeHtml(reservation.date);
    const time = escapeHtml(reservation.time);
    const name = escapeHtml(reservation.name);
    const phone = escapeHtml(reservation.phone);

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        ...(reservation.email ? { reply_to: reservation.email } : {}),
        subject: `Pimm Reservation - Table ${reservation.tableId}`,
        text: [
          "New reservation request",
          "",
          `Name: ${reservation.name}`,
          `Phone: ${reservation.phone}`,
          `Table: ${reservation.tableId}`,
          `Date: ${reservation.date}`,
          `Time: ${reservation.time}`,
        ].join("\n"),
        html: `
          <div style="font-family: Arial, sans-serif; color: #1f1f1f; line-height: 1.5;">
            <h2 style="margin: 0 0 16px;">New reservation request</h2>
            <table style="border-collapse: collapse; width: 100%; max-width: 520px;">
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: 700;">Name</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: 700;">Phone</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: 700;">Table</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${table}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: 700;">Date</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${date}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: 700;">Time</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${time}</td>
              </tr>
            </table>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      return jsonResponse({ error: await response.text() }, response.status);
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({ error: String(error) }, 500);
  }
});

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...getCorsHeaders(),
      "Content-Type": "application/json",
    },
  });
}

function getCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

function validateReservation(reservation: Reservation) {
  if (!reservation || typeof reservation !== "object") {
    return "Invalid reservation payload";
  }

  if (!Number.isInteger(reservation.tableId) || reservation.tableId < 1 || reservation.tableId > 10) {
    return "Invalid table number";
  }

  if (!reservation.date || !reservation.time || !reservation.name?.trim() || !reservation.phone?.trim()) {
    return "Missing reservation fields";
  }

  return "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
