import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

import nodemailer from 'nodemailer';

/*
  Email delivery — two providers, chosen automatically:

  1. SMTP (e.g. Gmail) — used when SMTP_HOST + SMTP_USER + SMTP_PASSWORD are set.
     Railway allows outbound SMTP only on the Pro plan and above.
       SMTP_HOST=smtp.gmail.com
       SMTP_PORT=465                 (465 = SSL, 587 = STARTTLS)
       SMTP_USER=you@gmail.com
       SMTP_PASSWORD=<16-char Google App Password, not your normal password>
       MAIL_FROM_EMAIL=you@gmail.com (Gmail only sends as your own address/aliases)

  2. Brevo HTTP API — used when BREVO_API_KEY is set and SMTP is not, or as an
     automatic fallback if SMTP fails.

  Optional: EMAIL_PROVIDER=smtp | brevo to force one.
  Always:   ADMIN_NOTIFY_EMAIL = where new-inquiry notifications go.

  Fails soft: email problems never break the API request flow.
*/

const BREVO_API_KEY = process.env.BREVO_API_KEY || '';
const SMTP = {
  host: env.smtp.host,
  port: env.smtp.port,
  user: env.smtp.user,
  pass: env.smtp.password,
};
const smtpReady = Boolean(SMTP.host && SMTP.user && SMTP.pass);
const brevoReady = Boolean(BREVO_API_KEY);
const forced = (process.env.EMAIL_PROVIDER || '').toLowerCase();
const primary = forced === 'brevo' && brevoReady ? 'brevo' : smtpReady ? 'smtp' : brevoReady ? 'brevo' : null;

const FROM = {
  email: process.env.MAIL_FROM_EMAIL || (smtpReady ? SMTP.user : '') || env.smtp.from || 'no-reply@example.com',
  name: process.env.MAIL_FROM_NAME || 'Pradosh Mukherjee',
};

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP.host,
      port: SMTP.port,
      secure: SMTP.port === 465, // 465 = implicit TLS; 587 = STARTTLS
      auth: { user: SMTP.user, pass: SMTP.pass },
      connectionTimeout: 15_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

async function sendSmtp({ to, subject, html, replyTo }) {
  await getTransporter().sendMail({
    from: `"${FROM.name}" <${FROM.email}>`,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
  });
}

async function sendBrevo({ to, subject, html, replyTo }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: FROM,
      to: [{ email: to }],
      subject,
      htmlContent: html,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Brevo ${res.status} ${text}`);
  }
}

async function send({ to, subject, html, replyTo }) {
  if (!primary || !to) {
    logger.warn(`[email] Email not configured (set SMTP_* or BREVO_API_KEY) — skipped "${subject}" to ${to}`);
    return { skipped: true };
  }
  const order = primary === 'smtp' ? ['smtp', ...(brevoReady ? ['brevo'] : [])] : ['brevo', ...(smtpReady ? ['smtp'] : [])];
  let lastErr;
  for (const provider of order) {
    try {
      if (provider === 'smtp') await sendSmtp({ to, subject, html, replyTo });
      else await sendBrevo({ to, subject, html, replyTo });
      logger.info(`[email] Sent "${subject}" to ${to} via ${provider === 'smtp' ? `SMTP (${SMTP.host})` : 'Brevo API'}`);
      return { ok: true, provider };
    } catch (err) {
      lastErr = err;
      logger.error(`[email] ${provider} failed "${subject}" to ${to}: ${err.message}`);
    }
  }
  return { error: lastErr?.message };
}

/* Called once at startup: logs which provider is active and checks the SMTP login. */
export async function verifyEmail() {
  if (!primary) return logger.warn('[email] No email provider configured');
  logger.info(`[email] Provider: ${primary}${primary === 'smtp' && brevoReady ? ' (Brevo fallback on)' : ''}`);
  if (smtpReady) {
    try {
      await getTransporter().verify();
      logger.info(`[email] SMTP login OK (${SMTP.user} @ ${SMTP.host}:${SMTP.port})`);
    } catch (err) {
      logger.error(`[email] SMTP check failed: ${err.message}`);
    }
  }
}

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const owner = () => process.env.ADMIN_NOTIFY_EMAIL || env.smtp.adminNotify;

export const emailService = {
  /* ---------------------- CONTACT ---------------------- */
  async notifyNewContact(c) {
    return send({
      to: owner(),
      replyTo: c.email, // press Reply in Gmail to answer the client directly
      subject: `New project inquiry from ${c.name}`,
      html: `<h2>New contact message</h2>
             <p><b>Name:</b> ${c.name}</p>
             <p><b>Email:</b> ${c.email}</p>
             <p><b>Company:</b> ${c.company || '—'}</p>
             <p><b>Project type:</b> ${c.projectType}</p>
             <p><b>Budget:</b> ${c.budget || '—'}</p>
             <p><b>Message:</b><br/>${c.message}</p>`,
    });
  },

  /* -------------------- TESTIMONIALS (feedback) -------------------- */
  async notifyNewTestimonial(t) {
    return send({
      to: owner(),
      subject: `New testimonial from ${t.name} (${t.rating}★)`,
      html: `<h2>New testimonial awaiting review</h2>
             <p><b>Name:</b> ${t.name}</p>
             <p><b>Email:</b> ${t.email}</p>
             <p><b>Company:</b> ${t.company || '—'}</p>
             <p><b>Rating:</b> ${t.rating} / 5</p>
             <p><b>Message:</b><br/>${t.message}</p>`,
    });
  },
  async sendTestimonialAckToClient(t) {
    return send({
      to: t.email,
      subject: 'Thank you for your feedback',
      html: `<h2>Thank you, ${t.name}!</h2>
             <p>Your feedback has been received and is awaiting review before it appears publicly.</p>
             <blockquote style="border-left:3px solid #7c5cff;padding-left:12px;color:#555">${t.message}</blockquote>
             <p>I appreciate you taking the time to share it.</p>`,
    });
  },
  async sendTestimonialStatusToClient(t) {
    if (!t.email) return;
    if (t.status === 'approved') {
      return send({
        to: t.email,
        subject: 'Your testimonial is now live 🎉',
        html: `<h2>Thank you, ${t.name}!</h2>
               <p>Your testimonial has been <b>approved</b> and is now visible on the site. Thank you for your support!</p>`,
      });
    }
    if (t.status === 'rejected') {
      return send({
        to: t.email,
        subject: 'About your recent feedback',
        html: `<p>Hi ${t.name},</p>
               <p>Thank you for your feedback. After review it won't be published on the site, but it's genuinely appreciated.</p>`,
      });
    }
  },

  /* ---------------------- DONATIONS (payment) ---------------------- */
  async sendPaymentStatusToClient(d) {
    if (!d.email) return;
    if (d.status === 'successful') {
      return send({
        to: d.email,
        subject: 'Thank you for supporting my work ❤️',
        html: `<h2>Thank you, ${d.name}!</h2>
               <p>Your support of <b>${inr(d.amount)}</b> was received successfully.</p>
               <p><b>Transaction reference:</b> ${d.paymentId || d.orderId}</p>
               <p>It genuinely helps me keep building and sharing open work.</p>`,
      });
    }
    return send({
      to: d.email,
      subject: 'Your payment could not be completed',
      html: `<p>Hi ${d.name || 'there'},</p>
             <p>Unfortunately your payment of <b>${inr(d.amount)}</b> could not be verified, so it was not completed. No amount has been confirmed on our side.</p>
             <p>If you believe you were charged, please reply to this email and we'll look into it.</p>
             <p><b>Reference:</b> ${d.orderId}</p>`,
    });
  },
  async notifyPaymentToOwner(d) {
    const ok = d.status === 'successful';
    return send({
      to: owner(),
      subject: `${ok ? 'New support payment' : 'Failed payment attempt'}: ${inr(d.amount)}`,
      html: `<p><b>Status:</b> ${d.status}</p>
             <p><b>${d.name || 'Someone'}</b> (${d.email || 'no email'}) — ${inr(d.amount)}</p>
             <p><b>Message:</b> ${d.message || '—'}</p>
             <p><b>Order ID:</b> ${d.orderId}</p>
             <p><b>Payment ID:</b> ${d.paymentId || '—'}</p>`,
    });
  },
};
