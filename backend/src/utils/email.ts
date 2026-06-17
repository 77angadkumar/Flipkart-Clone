import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

export async function sendEmail(to: string, subject: string, html: string) {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    logger.info("Email skipped because SMTP is not configured", { to, subject });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
  });

  await transporter.sendMail({
    from: `"Bazaarly" <${env.SMTP_USER}>`,
    to,
    subject,
    html
  });
}
