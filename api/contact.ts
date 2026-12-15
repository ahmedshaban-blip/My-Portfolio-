import { createHash } from "crypto";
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

const encodeSubjectUtf8 = (subject: string) =>
  `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;

const wrapBase64 = (text: string) => {
  const b64 = Buffer.from(text, "utf8").toString("base64");
  return b64.match(/.{1,76}/g)?.join("\r\n") ?? "";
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
        // Multi-line SMTP responses have '-' at index 3; final line has ' '.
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

        const safeName = sanitizeHeader(senderName);
        const safeEmail = sanitizeHeader(senderEmail);
        const subject = encodeSubjectUtf8(`Portfolio Message from ${safeName}`);
        const dateHeader = new Date().toUTCString();

        const bodyText = [
          `New message from your portfolio contact form:`,
          ``,
          `Name: ${safeName}`,
          `Email: ${safeEmail}`,
          `Sent at: ${new Date().toISOString()}`,
          ``,
          `Message:`,
          `----------------------------------------`,
          message.trim(),
        ].join("\r\n");

        const rawMime = [
          `From: "Portfolio Contact" <${user}>`,
          `To: <${to}>`,
          `Reply-To: "${safeName.replace(/"/g, "'")}" <${safeEmail}>`,
          `Subject: ${subject}`,
          `Date: ${dateHeader}`,
          `MIME-Version: 1.0`,
          `Content-Type: text/plain; charset=UTF-8`,
          `Content-Transfer-Encoding: base64`,
          ``,
          wrapBase64(bodyText),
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
