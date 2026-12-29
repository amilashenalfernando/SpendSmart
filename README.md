<h1 align="center">SpendSmart</h1>

<p align="center">
  A personal finance tracker for Sri Lankan households.<br>
  Set a budget in rupees, see what you can still spend this week, and track your savings.
</p>

<p align="center">
  <a href="https://spend-smart-money-management-system.vercel.app/"><strong>Open SpendSmart ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://spend-smart-money-management-system.vercel.app/register">Create an account</a>
</p>

[![SpendSmart dashboard showing the weekly budget, remaining balance and savings vault](docs/screenshots/dashboard.jpg)](docs/screenshots/dashboard.jpg)

<p align="center"><sub>Sample budget: Rs. 25,000 for the week · Rs. 10,800 spent · Rs. 14,200 left</sub></p>

## What you can do

| Track income and expenses | Find a payment |
| :--- | :--- |
| [![New transaction form with income, expense and savings options](docs/screenshots/entry.jpg)](docs/screenshots/entry.jpg) | [![Transaction history with filters and amounts in rupees](docs/screenshots/transactions.jpg)](docs/screenshots/transactions.jpg) |
| Record a salary or purchase. Move money into savings without counting it as spending. | Search by title or note, filter by month or category, and export the results as a PDF. |
| **See where your money goes** | **Sign in your way** |
| [![Six-month comparison, spending by category and daily expenses](docs/screenshots/reports.jpg)](docs/screenshots/reports.jpg) | [![Sign-in screen with Google and email options](docs/screenshots/login.jpg)](docs/screenshots/login.jpg) |
| Compare six months of income and expenses, explore spending by category, and download monthly statements. | Use Google or an email address and password. You can also link Google later in Settings. |

*All screenshots use fictional data.*

## Technology stack

| Layer | Technology | What it does in SpendSmart |
| :--- | :--- | :--- |
| Interface | React, TypeScript, Tailwind CSS | Powers the dashboard, transaction forms, budget controls and search filters. |
| Application server | Next.js App Router, Vercel | Renders the dashboard and reports on the server. API routes validate and save changes from the browser. |
| Authentication | NextAuth.js, Google OAuth, bcrypt | Supports Google sign-in and password checks against stored hashes. A signed-in session identifies whose records to load. |
| Database | Prisma ORM, PostgreSQL on Neon | Connects each user to their transactions and linked sign-in accounts. Prisma handles database queries and schema migrations. |
| Charts and exports | Recharts, html2canvas, jsPDF | Draws spending trends and category breakdowns, then lets users download PDF statements from the browser. |

## Architecture

SpendSmart runs as one full-stack Next.js application. The browser handles interaction and display. Only the server connects to the database.

```mermaid
flowchart LR
    UI["Browser · React"] <-->|HTTPS| App["Next.js on Vercel"]
    App <-->|Prisma| DB[("PostgreSQL · Neon")]
    App <-->|Session| Auth["NextAuth.js"]
    Auth <-->|OAuth| Google["Google"]
```

**What happens when you record a Rs. 1,500 expense?**

1. The [transaction form](src/components/forms/TransactionForm.tsx) sends the amount, category, date and description to the [transactions API](src/app/api/transactions/route.ts).
2. The server validates the entry and uses the [signed-in session](src/lib/auth.ts) to identify the owner. Prisma saves the transaction under that user's ID.
3. The [dashboard](src/app/(dashboard)/dashboard/page.tsx) refreshes. In the sample week above, spending rises from **Rs. 10,800 to Rs. 12,300** and the remaining budget falls to **Rs. 12,700**.

**What if you save it instead?** Moving Rs. 1,500 into the vault also leaves **Rs. 12,700** available this week, but spending stays at **Rs. 10,800**. The dashboard and reports share the same [ledger calculations](src/lib/ledger.ts) so neither counts a transfer as a purchase.

Transactions are stored in PostgreSQL in Sri Lankan rupees. Custom budget limits and display currency preferences are saved in the current browser.

---

[Amila Fernando](https://github.com/amilashenalfernando) · [LinkedIn](https://www.linkedin.com/in/amilashenalfernando)
