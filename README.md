# Healthy Heart Life Flow — Vercel registration

This project sends website registration-interest submissions to **jjone012@odu.edu**.

## Files
- `index.html` — public website and registration form
- `api/register.js` — Vercel serverless endpoint; sends plain-text email through Resend

## Required setup (no credentials in website code)

1. Create a Resend account at https://resend.com/.
2. Add and verify a domain you control in Resend. Follow the DNS instructions Resend provides.
   - The sender address must belong to a domain verified in your Resend account.
   - Do not use the visitor's email as the sender. The visitor's email is set as `Reply-To`.
3. Deploy this folder to Vercel.
4. In Vercel, open **Project → Settings → Environment Variables** and add:
   - `RESEND_API_KEY` — your Resend API key; set its type to **Secret** and apply it to Production (and Preview only if needed).
   - `RESEND_FROM_EMAIL` — a sender address on the domain you verified, e.g. `Website <registrations@your-verified-domain.com>`.
5. Redeploy after adding or changing environment variables.
6. Submit a test registration and confirm it arrives at `jjone012@odu.edu`.

## Security notes
- Never put `RESEND_API_KEY` in `index.html`, client-side JavaScript, Git, or a public `.env` file.
- Vercel environment variables are the appropriate place for the server-side secret. Restrict project access to trusted administrators.
- The API validates input, limits field sizes, checks same-origin browser requests, uses a honeypot, and does not log submitted personal information.
- The form sends only name, email, and optional message. It does not collect medical information.
- This function does not persist submissions in a database.
- A honeypot is basic bot deterrence, not comprehensive rate limiting. Before a public launch, enable Vercel Firewall rate limiting (or another server-side rate limiter) on `/api/register` and monitor email usage.
- The recipient is fixed server-side to `jjone012@odu.edu`; visitors cannot choose another destination.
- Email delivery depends on Resend account status, sender-domain verification, and the recipient mail system. Test before announcing registration.

## Deploy
Import this folder into a Vercel project as a static site. Vercel automatically deploys the `api/register.js` file as a Function.
