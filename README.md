# Healthy Heart Life Flow

This static site has a registration interest form. Each submission is sent through EmailJS and emailed to the program organizer. Each email includes the registrant's name, email address, and optional note.

## Files

- `index.html` — public website and registration form
- `api/register.js` — Vercel serverless endpoint that delivers form submissions through EmailJS

## EmailJS and Vercel setup

1. Create an EmailJS account and connect the mailbox that should send the notifications. EmailJS supports personal email services for low-volume notifications; check your mailbox provider's sending limits.
2. In EmailJS, create an email template with:
   - **To Email:** `{{to_email}}`
   - **Reply To:** `{{email}}`
   - Message content containing `{{name}}`, `{{email}}`, and `{{message}}`.
   The recipient is supplied by the Vercel `EMAIL` setting, not by the website visitor.
3. Copy the EmailJS **Service ID**, **Template ID**, and **Public Key** from your EmailJS account.
4. In Vercel, open **Project → Settings → Environment Variables** and add these for **Production**:
   - `EMAILJS_SERVICE_ID` — the EmailJS service ID.
   - `EMAILJS_TEMPLATE_ID` — the EmailJS template ID.
   - `EMAILJS_PUBLIC_KEY` — the EmailJS public key.
   - `EMAIL` — recipient address for registrations (currently `jjone012@odu.edu`).
5. Redeploy after adding or changing environment variables.
6. Submit a test registration and confirm it arrives at the address stored in `EMAIL`.

## Registration and privacy

- The API validates the name and email, limits field lengths and request size, checks same-origin browser requests, uses a honeypot, and does not log submitted personal information.
- Only name, email, and the optional note are sent. The site asks visitors not to include medical, financial, or other sensitive details.
- Submissions are delivered by email and are not stored in a database by this project.
- The honeypot is basic bot deterrence, not comprehensive rate limiting. Enable Vercel Firewall rate limiting for `/api/register` and monitor email usage before promoting the form widely.
- Email delivery depends on the connected EmailJS mailbox, template, environment variables, and recipient mail system.
