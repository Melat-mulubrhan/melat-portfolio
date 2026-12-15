# Melat Mulubrihan — Portfolio

Responsive React + JavaScript portfolio built with Vite. All portfolio content is static and there is no backend or persistence.

## Run locally

```sh
npm install
npm run dev
```

## Checks

```sh
npm test
npm run build
```

The portfolio links to the provided email address and GitHub profile; LinkedIn and project repository links remain placeholders until provided. Project technology stacks are marked as unspecified rather than guessed.

## Email delivery setup

The contact form uses EmailJS. Create an EmailJS account and email service, then create a template containing variables for `from_name`, `from_email`, `reply_to`, `subject`, `message`, and `to_email`.

Copy `.env.example` to `.env.local` and fill in:

- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`

Restart `npm run dev` after changing environment variables. Keep private service credentials out of frontend code and GitHub. The EmailJS public key is intentionally safe to use in browser configuration. Configure EmailJS allowed origins and template restrictions in the EmailJS dashboard.
