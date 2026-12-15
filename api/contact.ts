import { createHash, randomBytes } from "crypto";
import { createRequire } from "module";
import tls from "tls";

const require = createRequire(import.meta.url);
const contactProfile = require("../src/data/profile/contact.json") as typeof import("../src/data/profile/contact.json");

type VercelRequest = {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

type VercelResponse = {
  setHeader: (key: string, value: string) => void;
  status: (statusCode: number) => {
    json: (body: Record<string, unknown>) => void;
  };
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const EMAIL_MAX = 254;
const MESSAGE_MAX = 2000;
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_SEC = 60 * 60;

const sanitizeHeader = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const encodeSubjectUtf8 = (subject: string) =>
  `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;

const wrapBase64 = (text: string) => {
  const b64 = Buffer.from(text, "utf8").toString("base64");
  return b64.match(/.{1,76}/g)?.join("\r\n") ?? "";
};

const formatCairoTimestamp = (date: Date): string => {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(date);

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value ?? "";

    const month = get("month");
    const day = get("day");
    const year = get("year");
    const hour = get("hour");
    const minute = get("minute");
    const dayPeriod = get("dayPeriod").toUpperCase();

    return `${day}-${month}-${year} · ${hour}:${minute} ${dayPeriod} (Cairo)`;
  } catch {
    return date.toUTCString();
  }
};

const buildEmailHtml = ({
  senderName,
  senderEmail,
  sentAtFormatted,
  message,
}: {
  senderName: string;
  senderEmail: string;
  sentAtFormatted: string;
  message: string;
}) => {
  const safeNameHtml = escapeHtml(senderName);
  const safeEmailHtml = escapeHtml(senderEmail);
  const safeTimeHtml = escapeHtml(sentAtFormatted);
  const safeMessageHtml = escapeHtml(message.trim()).replace(/\r?\n/g, "<br />");
  const replyHref = `mailto:${encodeURIComponent(senderEmail)}?subject=${encodeURIComponent(
    `Re: Portfolio Inquiry — ${senderName}`
  )}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Portfolio Message</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111111;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f5f7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#ffffff;border:1px solid #e5e5ea;border-radius:14px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:24px 28px 20px 28px;border-bottom:1px solid #ececef;">
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f3f0ff;color:#6b46e0;font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;">
                Portfolio Inquiry
              </span>
              <h1 style="margin:12px 0 4px 0;font-size:20px;font-weight:700;line-height:1.3;color:#0a0a0a;">
                New message from ${safeNameHtml}
              </h1>
              <p style="margin:0;font-size:13px;color:#6b6b70;">
                Submitted via ahmed-shaban-dev.vercel.app
              </p>
            </td>
          </tr>

          <!-- Sender Details -->
          <tr>
            <td style="padding:20px 28px 8px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #ececef;border-radius:10px;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #ececef;width:96px;font-size:12px;font-weight:600;color:#6b6b70;text-transform:uppercase;letter-spacing:0.04em;">
                    From
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #ececef;font-size:14px;font-weight:600;color:#111111;">
                    ${safeNameHtml}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #ececef;width:96px;font-size:12px;font-weight:600;color:#6b6b70;text-transform:uppercase;letter-spacing:0.04em;">
                    Email
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #ececef;font-size:14px;">
                    <a href="mailto:${safeEmailHtml}" style="color:#6b46e0;text-decoration:none;font-weight:500;">${safeEmailHtml}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;width:96px;font-size:12px;font-weight:600;color:#6b6b70;text-transform:uppercase;letter-spacing:0.04em;">
                    Sent at
                  </td>
                  <td style="padding:12px 16px;font-size:13px;color:#3a3a3c;">
                    ${safeTimeHtml}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message Body -->
          <tr>
            <td style="padding:16px 28px 24px 28px;">
              <p style="margin:0 0 8px 0;font-size:12px;font-weight:600;color:#6b6b70;text-transform:uppercase;letter-spacing:0.04em;">
                Message
              </p>
              <div style="padding:16px 18px;background-color:#ffffff;border:1px solid #e5e5ea;border-left:3px solid #6b46e0;border-radius:8px;font-size:14px;line-height:1.65;color:#1c1c1e;word-break:break-word;overflow-wrap:anywhere;">
                ${safeMessageHtml}
              </div>
            </td>
          </tr>

          <!-- Action Button -->
          <tr>
            <td style="padding:0 28px 28px 28px;">
              <a href="${replyHref}" style="display:inline-block;padding:11px 22px;background-color:#6b46e0;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;border-radius:999px;">
                Reply to ${safeNameHtml}
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:14px 28px;background-color:#fafafa;border-top:1px solid #ececef;font-size:12px;color:#8e8e93;">
              Tip: You can also hit <strong>Reply</strong> directly in Gmail — the reply address is pre-set to ${safeEmailHtml}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

async function sendViaGmailSmtp({
  user,
  pass,
  to,
  senderName,
  senderEmail,
  message,
}: {
  user: string;
  pass: string;
  to: string;
  senderName: string;
  senderEmail: string;
  message: string;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({
      host: "smtp.gmail.com",
      port: 465,
      servername: "smtp.gmail.com",
      timeout: 12000,
    });

    let buffer = "";
    let settled = false;
    let waiter: {
      expectedCode: string;
      resolve: (line: string) => void;
      reject: (err: Error) => void;
    } | null = null;

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (err) reject(err);
      else resolve();
    };

    const waitForCode = (expectedCode: string) =>
      new Promise<string>((res, rej) => {
        waiter = { expectedCode, resolve: res, reject: rej };
        flushBuffer();
      });

    const flushBuffer = () => {
      if (!waiter) return;
      let idx: number;
      while ((idx = buffer.indexOf("\r\n")) !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        if (line.length < 3) continue;
        if (line[3] === "-") continue;
        const current = waiter;
        waiter = null;
        if (line.startsWith(current.expectedCode)) {
          current.resolve(line);
        } else {
          current.reject(new Error(`SMTP unexpected response (${current.expectedCode}): ${line}`));
        }
        break;
      }
    };

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      flushBuffer();
    });

    socket.on("timeout", () => finish(new Error("SMTP connection timed out.")));
    socket.on("error", (err) => finish(err));

    const sendCommand = async (cmd: string, expectedCode: string) => {
      socket.write(`${cmd}\r\n`);
      return waitForCode(expectedCode);
    };

    (async () => {
      try {
        await waitForCode("220");
        await sendCommand("EHLO portfolio.local", "250");
        await sendCommand("AUTH LOGIN", "334");
        await sendCommand(Buffer.from(user, "utf8").toString("base64"), "334");
        await sendCommand(Buffer.from(pass, "utf8").toString("base64"), "235");
        await sendCommand(`MAIL FROM:<${user}>`, "250");
        await sendCommand(`RCPT TO:<${to}>`, "250");
        await sendCommand("DATA", "354");

        const now = new Date();
        const safeName = sanitizeHeader(senderName);
        const safeEmail = sanitizeHeader(senderEmail);
        const sentAtFormatted = formatCairoTimestamp(now);
        const subject = encodeSubjectUtf8(`Portfolio Message from ${safeName}`);
        const dateHeader = now.toUTCString();
        const boundary = `----=_Part_${randomBytes(12).toString("hex")}`;

        const bodyText = [
          `New message from your portfolio contact form:`,
          ``,
          `From: ${safeName}`,
          `Email: ${safeEmail}`,
          `Sent at: ${sentAtFormatted}`,
          ``,
          `Message:`,
          `----------------------------------------`,
          message.trim(),
        ].join("\r\n");

        const bodyHtml = buildEmailHtml({
          senderName: safeName,
          senderEmail: safeEmail,
          sentAtFormatted,
          message,
        });

        const rawMime = [
          `From: "Portfolio Contact" <${user}>`,
          `To: <${to}>`,
          `Reply-To: "${safeName.replace(/"/g, "'")}" <${safeEmail}>`,
          `Subject: ${subject}`,
          `Date: ${dateHeader}`,
          `MIME-Version: 1.0`,
          `Content-Type: multipart/alternative; boundary="${boundary}"`,
          ``,
          `--${boundary}`,
          `Content-Type: text/plain; charset=UTF-8`,
          `Content-Transfer-Encoding: base64`,
          ``,
          wrapBase64(bodyText),
          ``,
          `--${boundary}`,
          `Content-Type: text/html; charset=UTF-8`,
          `Content-Transfer-Encoding: base64`,
          ``,
          wrapBase64(bodyHtml),
          ``,
          `--${boundary}--`,
          `.`,
        ].join("\r\n");

        await sendCommand(rawMime, "250");
        socket.write("QUIT\r\n");
        finish();
      } catch (err) {
        finish(err instanceof Error ? err : new Error("Failed to send email."));
      }
    })();
  });
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  let parsedBody: Record<string, unknown> = {};
  if (typeof request.body === "string") {
    try {
      parsedBody = JSON.parse(request.body) as Record<string, unknown>;
    } catch {
      return response.status(400).json({ error: "Invalid request payload." });
    }
  } else if (request.body && typeof request.body === "object") {
    parsedBody = request.body as Record<string, unknown>;
  }

  // Honeypot field: bots fill hidden inputs, humans leave it blank.
  if (typeof parsedBody.website === "string" && parsedBody.website.trim().length > 0) {
    return response.status(200).json({ ok: true });
  }

  const name = typeof parsedBody.name === "string" ? parsedBody.name.trim() : "";
  const email = typeof parsedBody.email === "string" ? parsedBody.email.trim() : "";
  const message = typeof parsedBody.message === "string" ? parsedBody.message.trim() : "";

  if (!name || name.length > NAME_MAX) {
    return response.status(400).json({ error: "Please enter a valid name." });
  }
  if (!email || email.length > EMAIL_MAX || !EMAIL_REGEX.test(email)) {
    return response.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!message || message.length > MESSAGE_MAX) {
    return response.status(400).json({ error: "Please enter a message (up to 2,000 characters)." });
  }

  const gmailUser = (process.env.GMAIL_USER ?? contactProfile.email).trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  const recipientEmail = (process.env.CONTACT_TO_EMAIL ?? contactProfile.email).trim();

  if (!gmailUser || !gmailAppPassword) {
    return response.status(501).json({
      error: "Direct email delivery is not configured on the server yet.",
      configured: false,
    });
  }

  // Rate limit + backup inbox storage via existing Upstash Redis (non-blocking if absent).
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  let redisClient: InstanceType<typeof import("@upstash/redis").Redis> | null = null;

  if (redisUrl && redisToken) {
    try {
      const { Redis } = await import("@upstash/redis");
      redisClient = new Redis({ url: redisUrl, token: redisToken });
      const rawIp = request.headers?.["x-forwarded-for"];
      const ip = (Array.isArray(rawIp) ? rawIp[0] : rawIp ?? "").split(",")[0].trim() || "unknown";
      const ipHash = createHash("sha1").update(ip).digest("hex").slice(0, 16);
      const rateKey = `v:contact:rl:${ipHash}`;
      const count = await redisClient.incr(rateKey);
      if (count === 1) {
        await redisClient.expire(rateKey, RATE_LIMIT_WINDOW_SEC);
      }
      if (count > RATE_LIMIT_MAX) {
        return response.status(429).json({
          error: "Too many messages sent recently. Please try again later or email directly.",
        });
      }
    } catch {
      // Never block message delivery if Redis has a transient hiccup.
    }
  }

  try {
    await sendViaGmailSmtp({
      user: gmailUser,
      pass: gmailAppPassword,
      to: recipientEmail,
      senderName: name,
      senderEmail: email,
      message,
    });
  } catch {
    return response.status(502).json({
      error: "Could not deliver your message right now. Please try again or email directly.",
    });
  }

  if (redisClient) {
    try {
      const entry = JSON.stringify({
        name: sanitizeHeader(name),
        email: sanitizeHeader(email),
        message: message.slice(0, 1000),
        ts: Date.now(),
      });
      await redisClient.pipeline()
        .lpush("v:contact:inbox", entry)
        .ltrim("v:contact:inbox", 0, 49)
        .exec();
    } catch {
      // Backup storage is best-effort only.
    }
  }

  return response.status(200).json({ ok: true });
}
