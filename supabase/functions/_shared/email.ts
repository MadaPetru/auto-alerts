import nodemailer from 'npm:nodemailer@6.9.16';

function env(name: string, fallback = '') {
  return (Deno.env.get(name) ?? fallback).trim();
}

export function smtpConfigured() {
  return Boolean(env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS'));
}

export async function sendEmail(input: { to: string; subject: string; text: string; html?: string }) {
  if (!smtpConfigured()) {
    return { ok: false, skipped: true, detail: 'SMTP missing' };
  }
  const port = Number(env('SMTP_PORT', '465'));
  const transporter = nodemailer.createTransport({
    host: env('SMTP_HOST', 'smtp.gmail.com'),
    port,
    secure: env('SMTP_SECURE', 'true') !== 'false',
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS').replace(/\s+/g, '') },
  });
  await transporter.sendMail({
    from: env('EMAIL_FROM') || env('SMTP_USER'),
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html ?? `<p>${input.text}</p>`,
  });
  return { ok: true, skipped: false, detail: 'sent' };
}
