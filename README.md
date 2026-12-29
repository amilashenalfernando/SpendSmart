This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## SpendSmart configuration

Copy the variable names in [.env.example](./.env.example) into your local environment. Set both PostgreSQL URLs, a unique random `NEXTAUTH_SECRET`, and the canonical `NEXTAUTH_URL`. Never commit credentials.

**Password recovery:** set `RESEND_API_KEY` and `RESET_EMAIL_FROM` with a verified sender from [Resend](https://resend.com/docs/api-reference/emails/send-email), then restart the server. Use an HTTPS site URL outside localhost. Recovery uses the existing Prisma VerificationToken table. A link expires after 15 minutes, works only once, and is superseded by a new link. Requests for the same account within a minute do not send another email. Without email configuration, recovery is unavailable; signed-in password changes still require the current password.

**Balances:** enter transactions and budgets in LKR. Settings lets you apply a manual rate in LKR per unit of display currency, stored on this device. Reports and exports use the selected rate, not historical exchange rates. Net savings are income less expenses. Wallet change is net savings less deposits to the vault plus withdrawals. Dashboard wallet figures are monthly; Transactions summary cards cover all dates. The statement export includes all rows matching the active filters.

**Regression checks:** run `node --test scripts/regression.test.cjs` with development dependencies installed. These checks use mock database and email services.

## Hosting and Google sign-in

1. Configure a Next.js project in Vercel with a stable HTTPS domain. In its environment settings supply the PostgreSQL URLs, a unique random NEXTAUTH_SECRET, and NEXTAUTH_URL set to the exact site origin (no path or localhost). Keep secrets out of Git and client-side variables. Use separate databases and credentials for previews.
2. In [Google Cloud](https://console.cloud.google.com/auth/clients) configure Google Auth Platform branding and audience, then create a Web application OAuth client. Register the exact redirect URI `https://YOUR-DOMAIN/api/auth/callback/google`. For local testing, add `http://localhost:3001/api/auth/callback/google` to a development client and match NEXTAUTH_URL to that port. Enable test users while in testing; publish the audience before general release.
3. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the host. Google buttons appear only when both are configured. New verified Google users get a ledger; password users must sign in first and select Settings → Link Google account with the same email. Google-only accounts manage passwords through Google.
4. Verify a sender domain in Resend and set RESEND_API_KEY and RESET_EMAIL_FROM. Disable email click tracking for password-reset emails. The reset link includes a private URL fragment; do not share it.
5. Confirm the target database has the User, Account, VerificationToken and Transaction tables. For a new empty database run `npx prisma migrate deploy` before first use. Do not reset or seed an existing production database. Redeploy after changing environment variables.
6. Test sign-in, linking, reset delivery, expiry, replay rejection, sign-out and ledger isolation with separate test accounts. Run `node --test scripts/regression.test.cjs` for mocked checks.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# SpendSmart---Money-Management-System
