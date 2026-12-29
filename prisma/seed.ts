import { PrismaClient, Type, Category } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = process.env.DEMO_SEED_PASSWORD
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL || !password || password.length < 12) {
    throw new Error('Seed only a test database with a private DEMO_SEED_PASSWORD (12+ characters).')
  }
  const hashedPassword = await bcrypt.hash(password, 11)
  
  // Never overwrite an existing account or its ledger.
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@example.invalid',
      name: 'Demo User',
      password: hashedPassword,
      role: 'USER',
    },
  })

  const sriLankanExpenses = [
    { title: "Keells Supermarket - Weekly Provisions", cat: Category.FOOD, min: 9500, max: 18500, note: "Paid via Commercial Bank Debit Card" },
    { title: "Cargills Food City - Dairy & Vegetables", cat: Category.FOOD, min: 4200, max: 9800, note: "Card transaction" },
    { title: "PickMe Food Delivery - Dinner", cat: Category.FOOD, min: 1800, max: 4500, note: "Online order" },
    { title: "Perera & Sons - Quick Snacks & Pastries", cat: Category.FOOD, min: 850, max: 2100, note: "Cash / QR payment" },
    { title: "Lanka IOC / Ceypetco Auto Fuel (Petrol 92)", cat: Category.TRANSPORT, min: 5500, max: 12000, note: "National Fuel Pass QR Scan" },
    { title: "PickMe Ride - Colombo Town Hall", cat: Category.TRANSPORT, min: 650, max: 1850, note: "Tuk tuk ride" },
    { title: "Uber Intercity / Expressway Trip", cat: Category.TRANSPORT, min: 2500, max: 6000, note: "Southern Expressway toll included" },
    { title: "CEB Electricity Bill", cat: Category.HOUSING, min: 7500, max: 14500, note: "Online utility bill settlement" },
    { title: "National Water Supply & Drainage Board", cat: Category.HOUSING, min: 1200, max: 2800, note: "Monthly water utility" },
    { title: "SLT-Mobitel Home Fibre 100Mbps Broadband", cat: Category.HOUSING, min: 4600, max: 7200, note: "Fibre connection" },
    { title: "Dialog Axiata Mobile Postpaid & 4G", cat: Category.HOUSING, min: 2800, max: 5400, note: "Mobile bill" },
    { title: "Asiri / Nawaloka Pharmacy & Healthcare", cat: Category.HEALTH, min: 2500, max: 8000, note: "Medical prescription" },
    { title: "AIA / Ceylinco Life Insurance Premium", cat: Category.HEALTH, min: 6500, max: 15000, note: "Monthly policy installment" },
    { title: "SLIIT / National Institute Course Fee", cat: Category.EDUCATION, min: 18000, max: 45000, note: "Professional development" },
    { title: "Sarasavi Bookshop - Stationery & Tech Books", cat: Category.EDUCATION, min: 1800, max: 5200, note: "Educational materials" },
    { title: "Colombo City Centre (CCC) Cinema & Arcade", cat: Category.ENTERTAINMENT, min: 2500, max: 6500, note: "Weekend movie" },
    { title: "Daraz Sri Lanka Online Order", cat: Category.SHOPPING, min: 3500, max: 16000, note: "Delivered via Daraz Express" },
    { title: "Odel / House of Fashion Apparel", cat: Category.SHOPPING, min: 6000, max: 22000, note: "Clothing purchase" },
  ]

  const sriLankanIncomes = [
    { title: "Monthly Executive Salary - Commercial Bank", min: 260000, max: 320000, note: "Direct bank transfer" },
    { title: "Freelance Client Project Retainer (Overseas Remittance)", min: 140000, max: 250000, note: "USD inward remittance converted to LKR" },
    { title: "Fixed Deposit Monthly Interest Payout", min: 18000, max: 35000, note: "Sampath Bank FD Account" },
  ]

  const transactions: any[] = []
  const now = new Date()

  // Generate 3 months of authentic transactions
  for (let monthOffset = 2; monthOffset >= 0; monthOffset--) {
    // 1st of month: Primary salary
    const salaryDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1, 9, 30)
    transactions.push({
      userId: demoUser.id,
      title: sriLankanIncomes[0].title,
      amount: Math.floor(Math.random() * (sriLankanIncomes[0].max - sriLankanIncomes[0].min)) + sriLankanIncomes[0].min,
      type: Type.INCOME,
      category: Category.OTHER,
      date: salaryDate,
      note: sriLankanIncomes[0].note,
    })

    // 15th of month: Freelance / Consulting payout
    const freelanceDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 15, 14, 0)
    transactions.push({
      userId: demoUser.id,
      title: sriLankanIncomes[1].title,
      amount: Math.floor(Math.random() * (sriLankanIncomes[1].max - sriLankanIncomes[1].min)) + sriLankanIncomes[1].min,
      type: Type.INCOME,
      category: Category.OTHER,
      date: freelanceDate,
      note: sriLankanIncomes[1].note,
    })

    // 25th of month: FD Interest
    const fdDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 25, 11, 15)
    transactions.push({
      userId: demoUser.id,
      title: sriLankanIncomes[2].title,
      amount: Math.floor(Math.random() * (sriLankanIncomes[2].max - sriLankanIncomes[2].min)) + sriLankanIncomes[2].min,
      type: Type.INCOME,
      category: Category.OTHER,
      date: fdDate,
      note: sriLankanIncomes[2].note,
    })

    // Monthly regular expenses throughout the month
    for (let day = 2; day <= 28; day += 2) {
      const expTemplate = sriLankanExpenses[Math.floor(Math.random() * sriLankanExpenses.length)]
      const expDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, day, Math.floor(Math.random() * 12) + 8, Math.floor(Math.random() * 59))
      const amount = Math.floor(Math.random() * (expTemplate.max - expTemplate.min)) + expTemplate.min

      transactions.push({
        userId: demoUser.id,
        title: expTemplate.title,
        amount,
        type: Type.EXPENSE,
        category: expTemplate.cat,
        date: expDate,
        note: expTemplate.note,
      })
    }
  }

  await prisma.transaction.createMany({
    data: transactions
  })

  console.log(`Successfully seeded ${transactions.length} Sri Lankan transactions on Neon Cloud Postgres!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
