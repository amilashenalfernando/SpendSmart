<h1 align="center">SpendSmart</h1>

<p align="center">
  A personal finance tracker built for Sri Lankan households.<br>
  Plan a weekly budget, track spending in rupees, and keep savings separate from everyday cash.
</p>

<p align="center">
  <a href="https://spend-smart-money-management-system.vercel.app/"><strong>Open SpendSmart ↗</strong></a>
  &nbsp; · &nbsp; <a href="#product-tour">Product tour</a>
  &nbsp; · &nbsp; <a href="#architecture">Architecture</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
</p>

[![SpendSmart dashboard showing a weekly budget of Rs. 25,000, Rs. 10,800 spent and Rs. 14,200 remaining](docs/screenshots/dashboard.jpg)](docs/screenshots/dashboard.jpg)

<p align="center"><sub>Dashboard · All screenshots use a fictional account and sample transactions.</sub></p>

## Product tour

| Record a transaction | Find a payment |
| :--- | :--- |
| [![New transaction form with income, expense and savings options](docs/screenshots/entry.jpg)](docs/screenshots/entry.jpg) | [![Transaction history with search, filters and amounts in rupees](docs/screenshots/transactions.jpg)](docs/screenshots/transactions.jpg) |
| Enter an amount in LKR, choose a category, and add a date and note. | Search titles and notes, filter by month or category, and export all matching rows to PDF. |
| **Review a month** | **Sign in** |
| [![Six months of income and expenses, a category breakdown and daily spending](docs/screenshots/reports.jpg)](docs/screenshots/reports.jpg) | [![SpendSmart sign-in page with Google and email options](docs/screenshots/login.jpg)](docs/screenshots/login.jpg) |
| Compare six months of income and expenses, see daily spending, and download a monthly statement. | Use email and password or Google. Existing users can link Google in Settings after signing in with their password. |

### Why the wallet and savings numbers differ

Moving money to savings is a transfer, not a purchase. In the dashboard above:

| This month | Amount |
| :--- | ---: |
| Income | Rs. 169,000 |
| Expenses | − Rs. 78,800 |
| **Net savings** | **Rs. 90,200** |
| Moved to the vault | − Rs. 22,000 |
| **Available in the wallet** | **Rs. 68,200** |

The **Rs. 89,000** in the vault includes earlier months. A withdrawal moves money back to the wallet without inflating income. The [ledger calculations](src/lib/ledger.ts) use integer cents when summing transactions.

## Architecture

SpendSmart uses **Next.js App Router**, **React**, **TypeScript** and **Tailwind CSS**. The hosted app runs on **Vercel** with **PostgreSQL on Neon**.

| Layer | How it works |
| :--- | :--- |
| [Authentication](src/lib/auth.ts) | NextAuth handles JWT sessions and bcrypt password checks. [Google sign-in](src/lib/googleAccount.ts) identifies returning users by their Google account ID, not by email alone. |
| [Data access](src/app/api/transactions/route.ts) | Server routes scope ledger queries to the signed-in user. Prisma maps [users, linked accounts and transactions](prisma/schema.prisma) to PostgreSQL. |
| [Reporting](src/components/reports/ReportsClient.tsx) | Recharts visualizes the ledger. [PDF export](src/components/reports/DownloadReportButton.tsx) uses html2canvas and jsPDF to paginate statements in the browser. |
| [Display settings](src/components/providers/CurrencyProvider.tsx) | Entries stay in LKR. A manual exchange rate can display USD, EUR, GBP or JPY. Currency preferences and custom budget limits live in browser storage, not in the database. |

## Run locally

Use Node.js 22 LTS, npm and an empty **development** PostgreSQL database. The commands below use a macOS or Linux shell.

**1. Clone the project and prepare the environment.**

```sh
git clone https://github.com/amilashenalfernando/SpendSmart.git
cd SpendSmart
cp .env.example .env
openssl rand -base64 32
```

**2. Edit `.env`** using the [example configuration](.env.example). Keep real credentials out of Git.

| Variable | Value |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string for the app. Use the pooled URL on Neon. |
| `DIRECT_URL` | Direct connection to the same database for Prisma migrations. |
| `NEXTAUTH_SECRET` | The random value printed by OpenSSL. |
| `NEXTAUTH_URL` | `http://localhost:3000` or the exact origin of your development server. |

**3. Install dependencies, apply migrations and start the app.**

```sh
npm ci
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000) and create an account. Email and password registration works without Google or Resend. A new account starts with an empty ledger.

## Optional integrations

<details>
<summary><strong>Google sign-in and account linking</strong></summary>

1. Set up branding and audience in [Google Auth Platform](https://console.cloud.google.com/auth/clients). Create a **Web application** OAuth client.
2. Register the exact callback URI. For the local defaults, use `http://localhost:3000/api/auth/callback/google`. For production, use `https://YOUR-DOMAIN/api/auth/callback/google`. Use separate development and production clients.
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the server. Restart or redeploy. The Google button appears only when both values are present.
4. Add test users as needed while testing and check audience settings before public release. For an existing password account, sign in first and choose **Settings → Link Google account** with the same email. Google-only users manage their password through Google.

</details>

<details>
<summary><strong>Password recovery with Resend</strong></summary>

Set `RESEND_API_KEY` and `RESET_EMAIL_FROM` using a [verified sender domain](https://resend.com/domains). Disable click tracking for reset emails. The link contains a private token and should not be shared.

[Password recovery](src/app/api/auth/reset-password/route.ts) issues a single-use link valid for 15 minutes. A new link replaces the previous one, and requests within a minute are suppressed. Recovery is disabled without email configuration. Standard password registration does not verify email ownership.

</details>

## Testing and deployment

```sh
node --test scripts/regression.test.cjs
npm run lint
npm run build
```

The [regression suite](scripts/regression.test.cjs) covers ledger arithmetic, transfers, sorting, password reset tokens and Google account linking with mocked services. Test live sign-in, account isolation and email delivery separately.

For Vercel, set the server variables above in **Production**, use the site's HTTPS origin for `NEXTAUTH_URL`, and redeploy after changes. Keep preview credentials and databases separate. Apply migrations to the intended database; never reset or seed production to set up a demo.

[GET /api/health](https://spend-smart-money-management-system.vercel.app/api/health) runs a database query. HTTP `200` means it succeeded; `503` means it failed. This check does not test Google sign-in or email delivery.

---

Built by [Amila Fernando](https://github.com/amilashenalfernando) · [LinkedIn](https://www.linkedin.com/in/amilashenalfernando)
