// Run with node --test scripts/regression.test.cjs. No network or real accounts.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
require("ts-node").register({
  transpileOnly: true,
  compilerOptions: { module: "CommonJS", moduleResolution: "node", jsx: "react-jsx" },
});
require("tsconfig-paths").register({ baseUrl: ".", paths: { "@/*": ["src/*"] } });
const { summarizeLedger } = require("../src/lib/ledger");
const entry = (amount, type, note = null, title = "") => ({ amount, type, category: "FOOD", title, note });

test("withdrawals restore the wallet without becoming income", () => {
  const result = summarizeLedger([
    entry(100000, "INCOME"), entry(30000, "EXPENSE"),
    entry(20000, "EXPENSE", "[SAVINGS_DEPOSIT]"),
    entry(5000, "INCOME", "[SAVINGS_WITHDRAW]"),
  ]);
  assert.equal(result.walletBalance, 55000);
  assert.equal(result.vaultSavings, 15000);
  assert.equal(result.netBalance, 70000);
  assert.equal(result.savingsRate, 70);
  assert.deepEqual(result.categories.FOOD, { total: 30000, count: 1 });
});

test("deficits, fractional amounts, and legacy transfers are preserved", () => {
  const result = summarizeLedger([
    entry(0.1, "INCOME"), entry(0.2, "INCOME"), entry(20.3, "EXPENSE"),
    entry(5, "INCOME", null, "Withdrawal from My Savings"),
  ]);
  assert.equal(result.netBalance, -20);
  assert.equal(result.walletBalance, -15);
  assert.equal(result.vaultSavings, -5);
  assert.equal(summarizeLedger([]).savingsRate, 0);
});

// Load route handlers with a database double. Never instantiate Prisma or send email.
const db = { $transaction: work => work(db) };
function stub(name, exports) {
  const id = require.resolve(name);
  require.cache[id] = { id, filename: id, loaded: true, exports };
}
stub("@/lib/prisma", db);
stub("@/lib/auth", { authOptions: {} });
stub("next-auth/next", { getServerSession: async () => ({ user: { id: "test" } }) });
const { GET } = require("../src/app/api/transactions/route");
const { POST } = require("../src/app/api/auth/reset-password/route");

test("sorting precedes pagination; export retains filters without the page limit", async () => {
  const queries = [];
  db.user = { findUnique: async () => ({ id: "test" }) };
  db.transaction = {
    findMany: async query => { queries.push(query); return []; },
    count: async () => 31,
  };
  const url = "http://localhost/api/transactions?category=FOOD&sort=amount_desc&limit=15&page=2";
  const response = await GET({ url });
  assert.equal((await response.json()).pagination.totalPages, 3);
  const [page] = queries;
  assert.equal(page.skip, 15);
  assert.equal(page.take, 15);
  assert.deepEqual(page.where, { userId: "test", category: "FOOD" });
  assert.deepEqual(page.orderBy, [{ amount: "desc" }, { id: "asc" }]);
  queries.length = 0;
  await GET({ url: url + "&export=all" });
  assert.deepEqual(queries, [{ where: page.where, orderBy: page.orderBy }]);
});

test("recovery requires a valid single-use link and stores only its digest", async t => {
  let saved, sent, password;
  db.user = {
    findUnique: async () => ({ id: "test", password: "old-hash" }),
    update: async ({ where, data }) => { assert.equal(where.id, "test"); password = data.password; },
  };
  db.verificationToken = {
    findFirst: async () => saved,
    create: async ({ data }) => { saved = data; },
    findUnique: async ({ where }) => saved?.token === where.token ? saved : null,
    deleteMany: async ({ where }) => {
      if (!saved || saved.identifier !== where.identifier || (where.token && where.token !== saved.token)) return { count: 0 };
      saved = null;
      return { count: 1 };
    },
  };
  process.env.NEXTAUTH_URL = "https://example.invalid";
  process.env.RESET_EMAIL_FROM = "test@example.invalid";
  process.env.RESEND_API_KEY = "mock";
  t.mock.method(global, "fetch", async (_, options) => {
    sent = JSON.parse(options.body).text;
    return { ok: true };
  });
  const post = body => POST({ json: async () => body });
  const email = "person@example.invalid";
  const newPassword = "test-only-password";
  assert.equal((await post({ email, newPassword })).status, 400);
  assert.equal((await post({ action: "request", email })).status, 200);
  const token = sent.match(/#token=([a-f0-9]{64})/)[1];
  assert.notEqual(saved.token, token);
  const body = { action: "reset", token, newPassword };
  const expiry = saved.expires;
  saved.expires = new Date(0);
  assert.equal((await post(body)).status, 400);
  assert.equal(password, undefined);
  saved.expires = expiry;
  assert.equal((await post(body)).status, 200);
  assert.ok(await bcrypt.compare(newPassword, password));
  assert.equal((await post(body)).status, 400);
});

const { resolveGoogleAccount } = require("../src/lib/googleAccount");
test("Google creates a new ledger once and resolves subsequent logins by subject", async () => {
  const identity = { sub: "google-1", email: "Person@Example.invalid" };
  let created;
  db.account = { findUnique: async () => created ? { user: created } : null };
  db.user = {
    findUnique: async () => null,
    create: async ({ data }) => {
      assert.equal(data.accounts.create.providerAccountId, identity.sub);
      assert.equal(data.email, "person@example.invalid");
      assert.equal(data.password, undefined);
      return created = { id: "ledger-1", email: data.email };
    },
  };
  assert.equal((await resolveGoogleAccount(identity)).id, "ledger-1");
  assert.equal((await resolveGoogleAccount({ ...identity, email: "changed@example.invalid" })).id, "ledger-1");
  assert.equal(await resolveGoogleAccount(identity, "other"), null);
});

test("email match alone never links a Google identity to existing finances", async () => {
  const identity = { sub: "google-2", email: "owner@example.invalid" };
  const owner = { id: "ledger-2", accounts: [] };
  let updates = 0;
  db.account = { findUnique: async () => null };
  db.user = {
    findUnique: async () => owner,
    update: async ({ where }) => {
      updates++;
      assert.deepEqual(where, { id: owner.id, email: identity.email });
      return owner;
    },
  };
  assert.equal(await resolveGoogleAccount(identity), null);
  assert.equal(await resolveGoogleAccount(identity, owner.id), null);
  assert.equal(await resolveGoogleAccount(identity, "other", owner.id), null);
  assert.equal(updates, 0);
  assert.equal(await resolveGoogleAccount(identity, owner.id, owner.id), owner);
  assert.equal(updates, 1);
});
