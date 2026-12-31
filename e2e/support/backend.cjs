// Runs the real backend app with an in-memory database.
// src/db.ts is replaced before anything imports it and .env is never read, so the shared Neon database cannot be reached.
const path = require('node:path')
const { createRequire } = require('node:module')

const root = path.resolve(__dirname, '../../web/backend')
const load = createRequire(path.join(root, 'package.json'))
load('tsx/cjs')

const users = new Map()
const row = (id) => {
  if (!users.has(id)) users.set(id, { user: { id, email: `${id}@example.test`, firstName: 'Test', role: 'USER' }, profile: null, goals: [], assessments: [] })
  return users.get(id)
}

const prisma = {
  user: {
    findUnique: async ({ where }) => row(where.id).user,
    findUniqueOrThrow: async ({ where }) => ({
      profile: row(where.id).profile,
      goals: row(where.id).goals.filter((g) => g.status === 'ACTIVE'),
    }),
  },
  userProfile: {
    findUnique: async ({ where }) => row(where.userId).profile,
    createMany: async ({ data: [profile] }) => {
      row(profile.userId).profile ??= { ...profile, onboardingCompletedAt: null }
    },
    updateMany: async ({ where, data }) => {
      const { profile } = row(where.userId)
      if (profile.onboardingCompletedAt) return { count: 0 }
      Object.assign(profile, data)
      return { count: 1 }
    },
  },
  goal: {
    findFirst: async ({ where }) => row(where.userId).goals.findLast((g) => (!where.type || g.type === where.type) && g.status === where.status) ?? null,
    create: async ({ data }) => void row(data.userId).goals.push({ status: 'ACTIVE', ...data }),
    updateMany: async ({ where, data }) => {
      const others = row(where.userId).goals.filter((g) => g.status === where.status && g.type !== where.type.not)
      others.forEach((g) => Object.assign(g, data))
      return { count: others.length }
    },
  },
  fitnessAssessment: {
    findFirst: async ({ where }) => row(where.userId).assessments.at(-1) ?? null,
    create: async ({ data }) => void row(data.userId).assessments.push(data),
  },
  exercise: {
    findMany: async () =>
      load('./src/data/exercise-catalog.ts').exerciseCatalog.map((e) => ({
        ...e,
        id: e.slug,
        equipment: e.equipment.map((option) => ({ equipment: { name: load('./src/data/exercise-catalog.ts').equipmentNames[option] } })),
      })),
  },
  $queryRaw: async () => [], // the row lock in setActiveGoal
  $transaction: (run) => run(prisma),
}

const db = path.join(root, 'src/db.ts')
require.cache[db] = { id: db, filename: db, loaded: true, exports: { prisma }, children: [], paths: [] }

const { app } = load('./src/app.ts')
if (require.cache[db].exports.prisma !== prisma) throw new Error('The in-memory database is not in use')
app.listen(Number(process.env.PORT))
