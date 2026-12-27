import nodemailer from 'nodemailer'

let transporter
let transporterConfigKey

function smtpConfiguration() {
  const host = process.env.SMTP_HOST?.trim()
  const from = process.env.MAIL_FROM?.trim()
  if (!host || !from) return null

  const port = Number(process.env.SMTP_PORT) || 587
  const secure = process.env.SMTP_SECURE === 'true' || port === 465
  return {
    host,
    port,
    secure,
    requireTLS: !secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    ...(process.env.SMTP_USER && process.env.SMTP_PASSWORD
      ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } }
      : {}),
    from,
  }
}

function getTransport(configuration) {
  const configKey = [configuration.host, configuration.port, configuration.secure, process.env.SMTP_USER].join('|')
  if (!transporter || transporterConfigKey !== configKey) {
    transporter = nodemailer.createTransport({
      host: configuration.host,
      port: configuration.port,
      secure: configuration.secure,
      requireTLS: configuration.requireTLS,
      connectionTimeout: configuration.connectionTimeout,
      greetingTimeout: configuration.greetingTimeout,
      socketTimeout: configuration.socketTimeout,
      ...(configuration.auth ? { auth: configuration.auth } : {}),
    })
    transporterConfigKey = configKey
  }
  return transporter
}

export async function sendEmail({ to, subject, text, html, replyTo }) {
  const configuration = smtpConfiguration()
  if (!configuration) return { status: 'skipped', error: 'SMTP settings are not configured.' }
  if (typeof to !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { status: 'skipped', error: 'No valid email recipient is configured.' }
  }

  try {
    await getTransport(configuration).sendMail({
      from: configuration.from,
      to,
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    })
    return { status: 'sent', error: null }
  } catch (error) {
    console.error('Email delivery failed:', error.message)
    return { status: 'failed', error: error.message }
  }
}
