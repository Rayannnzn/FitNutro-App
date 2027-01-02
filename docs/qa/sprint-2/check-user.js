// Read-only. Prints the saved goals and questionnaire answers of one test account.
// PowerShell, from the repository root:
//   Get-Content docs/qa/sprint-2/check-user.js -Raw | docker compose exec -T -e "QA_EMAIL=<email>" backend node -
require("dotenv/config");
const { Client } = require("pg");

(async () => {
  const email = process.env.QA_EMAIL;
  if (!email) throw new Error("Set QA_EMAIL to the test account's email");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await db.query("BEGIN READ ONLY");
    const user = (await db.query("SELECT * FROM users WHERE lower(email) = lower($1)", [email])).rows[0];
    if (!user) return console.log(`No user with email ${email}`);
    const goals = await db.query('SELECT * FROM goals WHERE "userId" = $1', [user.id]);
    const answers = await db.query('SELECT * FROM fitness_assessments WHERE "userId" = $1', [user.id]);
    const byDate = (a, b) => a.createdAt - b.createdAt;
    console.log(`Goals: ${goals.rowCount}`);
    console.table(goals.rows.sort(byDate).map((g) => ({ type: g.type, status: g.status, created: g.createdAt.toISOString() })));
    console.log(`Questionnaire submissions: ${answers.rowCount} (the last one is used)`);
    answers.rows.sort(byDate).forEach((a) => console.log(a.createdAt.toISOString(), JSON.stringify(a.answers)));
  } finally {
    await db.query("ROLLBACK");
    await db.end();
  }
})().catch((error) => {
  console.error("Check failed:", error.message);
  process.exitCode = 1;
});
