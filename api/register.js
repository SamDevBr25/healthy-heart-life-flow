// Vercel Serverless Function: POST /api/register
// EmailJS configuration is read from Vercel environment variables.
// Provider credentials are never included in the browser bundle.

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

  const serviceId = clean(process.env.EMAILJS_SERVICE_ID, 200);
  const templateId = clean(process.env.EMAILJS_TEMPLATE_ID, 200);
  const publicKey = clean(process.env.EMAILJS_PUBLIC_KEY, 200);
  const destination = clean(process.env.EMAIL || "jjone012@odu.edu", 150);

  if (!serviceId || !templateId || !publicKey || !emailPattern.test(destination)) {
    return sendJson(res, 503, { error: "Registration email is not configured yet. Please try again later." });
  }

  try {
    const emailResponse = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: destination,
          name,
          email,
          message: message || "(No additional message)"
        }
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
