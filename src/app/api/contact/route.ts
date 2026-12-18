import nodemailer from "nodemailer";

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return fail("Invalid request body.", 400);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return fail("Please fill in your name, email and message.", 400);
  }
  if (!EMAIL_RE.test(email)) {
    return fail("Please enter a valid email address.", 400);
  }
  if (name.length > 200 || email.length > 320 || message.length > 5000) {
    return fail("One of the fields is too long.", 400);
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM ?? process.env.SMTP_USER;

  if (!host || !user || !pass || !to || !from) {
    console.error("[contact] Missing SMTP environment variables.");
    return fail("The contact form is temporarily unavailable.", 500);
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transporter.sendMail({
      to,
      from,
      subject: `Portfolio contact from ${name}`.replace(/[\r\n]+/g, " "),
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    return Response.json({ ok: true });
  } catch (err) {
    const code = (err as { code?: string }).code;
    console.error("[contact] Failed to send email:", code, err);

    if (code === "EAUTH") {
      return fail("The mail server rejected the login. Please try again later.", 502);
    }
    if (code === "ETIMEDOUT" || code === "ESOCKET" || code === "ECONNECTION") {
      return fail("Could not reach the mail server. Please try again later.", 504);
    }
    return fail("Your message could not be sent. Please try again later.", 500);
  }
}
