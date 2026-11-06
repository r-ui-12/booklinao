import nodemailer from "nodemailer";

export async function sendMail(to, subject, text) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!user || !pass) throw new Error("Email is not configured (missing SMTP settings)");

  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass: pass.replace(/\s/g, "") },
  });

  const fromEmail = process.env.SMTP_FROM_EMAIL || user;
  await transport.sendMail({
    from: `"${process.env.SMTP_FROM_NAME || "BookLinao Library"}" <${fromEmail}>`,
    to,
    subject,
    text,
  });
}