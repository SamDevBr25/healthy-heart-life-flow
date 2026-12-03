# Healthy Heart Life Flow

This static site has a registration interest form that emails each submission to the program organizer. Each email includes the registrant's name, email address, and optional note.

## Files

- `index.html` — public website and registration form
- `api/register.js` — Vercel serverless endpoint that delivers form submissions through Resend

## Vercel setup

1. In Resend, verify a sender domain you control.
2. In Vercel, open **Project → Settings → Environment Variables** and add:
   - `EMAIL` — recipient address for registrations (already present in this project's Vercel settings).
   - `RESEND_API_KEY` — the Resend API key, set as a secret for Production.
   - `RESEND_FROM_EMAIL` — a sender address on the domain verified in Resend, such as `Website <registrations@your-verified-domain.com>`.
3. Redeploy after adding or changing environment variables.
4. Submit a test registration and confirm it arrives at the address stored in `EMAIL`.

## Registration and privacy

- The API validates the name and email, limits field lengths and request size, checks same-origin browser requests, uses a honeypot, and does not log submitted personal information.
- Only name, email, and the optional note are sent. The site asks visitors not to include medical, financial, or other sensitive details.
- Submissions are delivered by email and are not stored in a database by this project.
- The honeypot is basic bot deterrence, not comprehensive rate limiting. Enable Vercel Firewall rate limiting for `/api/register` and monitor email usage before promoting the form widely.
- Email delivery depends on the Resend account, verified sender domain, environment variables, and recipient mail system.
