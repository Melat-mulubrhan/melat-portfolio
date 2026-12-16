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

The contact form uses EmailJS. Create an EmailJS account and email service, then create a template with variables for `from_name`, `from_email`, `reply_to`, `subject`, and `message`. Set the template's **To Email** to `melhadiya10@gmail.com` in the EmailJS dashboard.

Copy `.env.example` to `.env.local` and replace its placeholders:

```dotenv
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

Set the same three variables in Netlify under **Site configuration → Environment variables**, then redeploy. Restart `npm run dev` after changing local environment variables. The EmailJS public key is intended for browser use; never put an EmailJS private key or other secret in a `VITE_` variable. Configure allowed origins in the EmailJS dashboard.
