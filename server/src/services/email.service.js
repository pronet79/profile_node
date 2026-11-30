import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

import nodemailer from 'nodemailer';

/*
  Email delivery through Gmail (SMTP). Railway allows outbound SMTP on the
  Pro plan and above.

  Railway → backend service → Variables:
    SMTP_HOST          smtp.gmail.com
    SMTP_PORT          465                       (465 = SSL, 587 = STARTTLS)
    SMTP_USER          amarlibrary@gmail.com     (the Gmail account that sends)
    SMTP_PASSWORD      16-character Google App Password (not your normal password)
    ADMIN_NOTIFY_EMAIL pradosh.net@gmail.com     (where new-inquiry alerts go)

  Optional:
    MAIL_FROM_NAME     name customers see          (default "Pradosh Mukherjee")
    MAIL_NOTIFY_NAME   name on YOUR notifications  (default "pradoshmukherjee.in")
    MAIL_REPLY_TO      where customer replies go   (default ADMIN_NOTIFY_EMAIL)
    SITE_URL           link in the email footer    (default https://pradoshmukherjee.in)

  Note: Gmail always sends from the SMTP_USER address. The NAME is yours to
  choose; the address shown next to it will be the Gmail account.

  Fails soft: email problems never break the API request flow.
*/

const SMTP = {
  host: env.smtp.host || 'smtp.gmail.com',
  port: env.smtp.port || 465,
  user: env.smtp.user,
  pass: (env.smtp.password || '').replace(/\s+/g, ''), // App Passwords are often pasted with spaces
};
const emailEnabled = Boolean(SMTP.user && SMTP.pass);

const FROM = { email: SMTP.user, name: process.env.MAIL_FROM_NAME || 'Pradosh Mukherjee' };
const NOTIFY_NAME = process.env.MAIL_NOTIFY_NAME || 'pradoshmukherjee.in';
const owner = () => process.env.ADMIN_NOTIFY_EMAIL || env.smtp.adminNotify || SMTP.user;
const REPLY_TO = () => process.env.MAIL_REPLY_TO || owner();
const SITE_URL = (process.env.SITE_URL || 'https://pradoshmukherjee.in').replace(/\/$/, '');
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');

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

async function send({ to, subject, html, text, replyTo, fromName }) {
  if (!emailEnabled || !to) {
    logger.warn(`[email] Gmail not configured (SMTP_USER / SMTP_PASSWORD missing) — skipped "${subject}" to ${to}`);
    return { skipped: true };
  }
  try {
    await getTransporter().sendMail({
      from: { name: fromName || FROM.name, address: FROM.email },
      to,
      subject,
      html,
      ...(text ? { text } : {}),
      ...(replyTo ? { replyTo } : {}),
    });
    logger.info(`[email] Sent "${subject}" to ${to} via Gmail`);
    return { ok: true };
  } catch (err) {
    logger.error(`[email] Gmail failed "${subject}" to ${to}: ${err.message}`);
    return { error: err.message };
  }
}

/* Called once at startup: checks the Gmail login and logs the result. */
export async function verifyEmail() {
  if (!emailEnabled) return logger.warn('[email] Gmail not configured — emails will be skipped');
  try {
    await getTransporter().verify();
    logger.info(`[email] Gmail login OK (${SMTP.user} via ${SMTP.host}:${SMTP.port})`);
  } catch (err) {
    logger.error(`[email] Gmail login failed: ${err.message}`);
  }
}

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/* ---------------------------- templates ---------------------------- */

// Everything a visitor types is escaped before it goes into an email.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = (v) => esc(v).replace(/\r?\n/g, '<br/>');

/* Short, human-friendly reference, e.g. PM-3F9A2C (last 6 chars of the id). */
const refOf = (doc) => `PM-${String(doc?._id || '').slice(-6).toUpperCase() || Date.now().toString(36).toUpperCase()}`;

/* Split "…\n\nTimeline: 3–6 months" (added by the website form) back out. */
function splitTimeline(message = '') {
  const m = String(message).match(/\n*\s*Timeline:\s*(.+)\s*$/i);
  return m ? { body: message.slice(0, m.index).trim(), timeline: m[1].trim() } : { body: message, timeline: '' };
}

function rows(pairs) {
  return pairs
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr>
        <td style="padding:10px 14px;border-bottom:1px solid #eceaf5;color:#6b6880;font-size:13px;width:130px;vertical-align:top">${k}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #eceaf5;color:#1d1b2e;font-size:14px">${v}</td>
      </tr>`)
    .join('');
}

/* Branded wrapper (inline styles — email clients ignore <style> blocks). */
function layout({ preheader = '', title, body }) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f3fa;font-family:Inter,Segoe UI,Arial,sans-serif">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f3fa;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6e3f3">
        <tr><td style="background:#0b0b14;padding:22px 28px">
          <table role="presentation" width="100%"><tr>
            <td><span style="display:inline-block;background:#7c5cff;color:#fff;font-weight:800;font-size:14px;border-radius:10px;padding:8px 10px">PM</span>
                <span style="color:#fff;font-weight:700;font-size:16px;margin-left:10px">Pradosh Mukherjee</span><br/>
                <span style="color:#9d98b8;font-size:12px;margin-left:46px">Senior Full-Stack Developer</span></td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:30px 28px 8px">
          <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;color:#1d1b2e">${title}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:22px 28px 28px;border-top:1px solid #eceaf5;color:#8a86a3;font-size:12px;line-height:1.6">
          <a href="${SITE_URL}" style="color:#7c5cff;text-decoration:none;font-weight:600">${SITE_HOST}</a> · Kolkata, India · Working worldwide
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

export const emailService = {
  /* ---------------------- CONTACT ---------------------- */
  /* To you. Sender name "pradoshmukherjee.in"; Reply goes straight to the client. */
  async notifyNewContact(c) {
    const ref = refOf(c);
    const { body, timeline } = splitTimeline(c.message);
    const table = rows([
      ['Name', esc(c.name)],
      ['Email', `<a href="mailto:${esc(c.email)}" style="color:#7c5cff">${esc(c.email)}</a>`],
      ['Company', esc(c.company)],
      ['Project type', esc(c.projectType)],
      ['Budget', esc(c.budget)],
      ['Timeline', esc(timeline)],
      ['Reference', ref],
    ]);
    return send({
      to: owner(),
      fromName: NOTIFY_NAME,
      replyTo: c.email,
      subject: `New inquiry: ${c.projectType || 'Project'} from ${c.name}${c.company ? ` (${c.company})` : ''} [${ref}]`,
      html: layout({
        preheader: `${c.name} sent a ${c.projectType || ''} brief${c.budget ? ` · ${c.budget}` : ''}`,
        title: 'New project inquiry',
        body: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eceaf5;border-radius:12px;overflow:hidden">${table}</table>
          <h3 style="margin:22px 0 8px;font-size:14px;color:#6b6880;text-transform:uppercase;letter-spacing:.06em">Brief</h3>
          <div style="background:#f7f6fd;border-left:3px solid #7c5cff;border-radius:8px;padding:14px 16px;color:#1d1b2e;font-size:14px;line-height:1.6">${nl2br(body)}</div>
          <p style="margin:22px 0 6px"><a href="mailto:${esc(c.email)}?subject=${encodeURIComponent(`Re: your project brief [${ref}]`)}" style="display:inline-block;background:#7c5cff;color:#fff;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:10px">Reply to ${esc(c.name)}</a></p>
          <p style="color:#8a86a3;font-size:12px">Or just press Reply — it goes to the client.</p>`,
      }),
      text: `New project inquiry [${ref}]\n\nName: ${c.name}\nEmail: ${c.email}\nCompany: ${c.company || '-'}\nProject type: ${c.projectType}\nBudget: ${c.budget || '-'}\nTimeline: ${timeline || '-'}\n\n${body}`,
    });
  },

  /* To the customer: a copy of their brief + what happens next. */
  async sendContactAckToClient(c) {
    if (!c?.email) return;
    const ref = refOf(c);
    const first = String(c.name || '').trim().split(/\s+/)[0] || 'there';
    const { body, timeline } = splitTimeline(c.message);
    const table = rows([
      ['Project type', esc(c.projectType)],
      ['Company', esc(c.company)],
      ['Budget', esc(c.budget)],
      ['Timeline', esc(timeline)],
      ['Reference', ref],
    ]);
    const step = (n, t, d) => `<tr><td style="padding:6px 0;vertical-align:top;width:34px"><span style="display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:8px;background:#efebff;color:#7c5cff;font-weight:700;font-size:12px">${n}</span></td>
      <td style="padding:6px 0;color:#1d1b2e;font-size:14px"><b>${t}</b><br/><span style="color:#6b6880">${d}</span></td></tr>`;
    return send({
      to: c.email,
      replyTo: REPLY_TO(),
      subject: `Thanks, ${first} — I've received your project brief [${ref}]`,
      html: layout({
        preheader: "Here's a copy of what you sent and what happens next.",
        title: `Thanks for reaching out, ${esc(first)}!`,
        body: `<p style="margin:0 0 18px;color:#3d3a52;font-size:15px;line-height:1.6">I've received your project brief and will personally reply within <b>24 hours</b> (working days, IST). Here's a copy for your records.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eceaf5;border-radius:12px;overflow:hidden">${table}</table>
          <h3 style="margin:22px 0 8px;font-size:14px;color:#6b6880;text-transform:uppercase;letter-spacing:.06em">Your brief</h3>
          <div style="background:#f7f6fd;border-left:3px solid #7c5cff;border-radius:8px;padding:14px 16px;color:#1d1b2e;font-size:14px;line-height:1.6">${nl2br(body)}</div>
          <h3 style="margin:26px 0 6px;font-size:14px;color:#6b6880;text-transform:uppercase;letter-spacing:.06em">What happens next</h3>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${step(1, 'I review your brief', 'And come back with questions and a rough approach.')}
            ${step(2, 'A short call (optional)', 'Free, 30 minutes, to make sure I understand the goal.')}
            ${step(3, 'Clear proposal', 'Scope, timeline and price in writing before any work starts.')}
          </table>
          <p style="margin:22px 0 0;color:#3d3a52;font-size:15px;line-height:1.6">Want to add something? Just reply to this email.</p>
          <p style="margin:18px 0 0;color:#1d1b2e;font-size:15px">Best regards,<br/><b>Pradosh Mukherjee</b><br/><span style="color:#6b6880;font-size:13px">Senior Full-Stack Developer</span></p>`,
      }),
      text: `Hi ${first},\n\nThanks for reaching out! I've received your project brief and will reply within 24 hours (working days, IST).\n\nReference: ${ref}\nProject type: ${c.projectType}\nBudget: ${c.budget || '-'}\nTimeline: ${timeline || '-'}\n\nYour brief:\n${body}\n\nWhat happens next:\n1. I review your brief\n2. A short call (optional)\n3. A clear proposal before any work starts\n\nBest regards,\nPradosh Mukherjee\n${SITE_URL}`,
    });
  },

  /* -------------------- TESTIMONIALS (feedback) -------------------- */
  async notifyNewTestimonial(t) {
    return send({
      to: owner(),
      fromName: NOTIFY_NAME,
      subject: `New testimonial from ${t.name} (${t.rating}★)`,
      html: `<h2>New testimonial awaiting review</h2>
             <p><b>Name:</b> ${esc(t.name)}</p>
             <p><b>Email:</b> ${esc(t.email)}</p>
             <p><b>Company:</b> ${esc(t.company) || '—'}</p>
             <p><b>Rating:</b> ${t.rating} / 5</p>
             <p><b>Message:</b><br/>${nl2br(t.message)}</p>`,
    });
  },
  async sendTestimonialAckToClient(t) {
    return send({
      to: t.email,
      subject: 'Thank you for your feedback',
      html: `<h2>Thank you, ${esc(t.name)}!</h2>
             <p>Your feedback has been received and is awaiting review before it appears publicly.</p>
             <blockquote style="border-left:3px solid #7c5cff;padding-left:12px;color:#555">${nl2br(t.message)}</blockquote>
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
      fromName: NOTIFY_NAME,
      subject: `${ok ? 'New support payment' : 'Failed payment attempt'}: ${inr(d.amount)}`,
      html: `<p><b>Status:</b> ${d.status}</p>
             <p><b>${esc(d.name) || 'Someone'}</b> (${esc(d.email) || 'no email'}) — ${inr(d.amount)}</p>
             <p><b>Message:</b> ${esc(d.message) || '—'}</p>
             <p><b>Order ID:</b> ${d.orderId}</p>
             <p><b>Payment ID:</b> ${d.paymentId || '—'}</p>`,
    });
  },
};
