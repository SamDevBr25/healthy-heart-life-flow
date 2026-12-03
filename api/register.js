// Vercel Serverless Function: POST /api/register
// Secrets are read only from Vercel environment variables.
// No API key or password is included in the browser bundle.

const MAX_BODY_BYTES = 10 * 1024;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function clean(value, maxLength) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  // Reject cross-origin browser submissions.
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return sendJson(res, 403, { error: "Request not allowed." });
      }
    } catch {
      return sendJson(res, 403, { error: "Request not allowed." });
    }
  }

  const contentType = String(req.headers["content-type"] || "");
  if (!contentType.toLowerCase().includes("application/json")) {
    return sendJson(res, 415, { error: "Unsupported content type." });
  }

  const declaredLength = Number(req.headers["content-length"] || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return sendJson(res, 413, { error: "Submission is too large." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch {
      return sendJson(res, 400, { error: "Invalid submission." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return sendJson(res, 400, { error: "Invalid submission." });
  }

  // Honeypot: silently accept bot submissions without sending email.
  if (clean(body.company, 200)) {
    return sendJson(res, 200, { ok: true });
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const message = clean(body.message, 500);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (name.length < 2 || !emailPattern.test(email)) {
    return sendJson(res, 400, { error: "Please provide a valid name and email address." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const destination = clean(process.env.EMAIL || "jjone012@odu.edu", 150);

  if (!apiKey || !fromEmail || !emailPattern.test(destination)) {
    return sendJson(res, 503, { error: "Registration email is not configured yet. Please try again later." });
  }

  const text = [
    "New Healthy Heart Life Flow registration interest",
    "",
    "Name: " + name,
    "Email: " + email,
    "",
    "Message:",
    message || "(No additional message)",
    "",
    "Submitted through the website registration form."
  ].join("\n");

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [destination],
        reply_to: email,
        subject: "New program registration interest",
        text
      })
    });

    if (!emailResponse.ok) {
      // Do not expose provider response, credentials, or customer data.
      return sendJson(res, 502, { error: "Email delivery failed. Please try again later." });
    }

    return sendJson(res, 200, { ok: true });
  } catch {
    return sendJson(res, 502, { error: "Email service is temporarily unavailable. Please try again later." });
  }
};
