import { prisma } from "../db.js";
import type { GoalType } from "../generated/prisma/client.js";

/** Makes `type` the user's only active goal. The previous one is kept as ABANDONED: plans point at it. */
export async function setActiveGoal(userId: string, type: GoalType): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // Two saves at once would otherwise both see no goal and leave the user with two active ones.
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

    await tx.goal.updateMany({
      where: { userId, status: "ACTIVE", type: { not: type } },
      data: { status: "ABANDONED" },
    });

    const current = await tx.goal.findFirst({ where: { userId, status: "ACTIVE", type }, select: { id: true } });
    if (!current) await tx.goal.create({ data: { userId, type } });
  });
}
