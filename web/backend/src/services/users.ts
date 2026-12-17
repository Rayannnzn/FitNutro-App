import { clerkClient } from "@clerk/express";
import { del, list } from "@vercel/blob";
import { prisma } from "../db.js";

/**
 * Copy one Clerk user into our users table.
 * Always reads the current state from Clerk, so webhooks
 * that arrive late or out of order cannot write stale data.
 * Returns null when Clerk no longer has the user.
 */
export async function syncUser(id: string) {
  const u = await clerkClient.users.getUser(id).catch((e: { status?: number }) => {
    // Deleted in Clerk after the event or session token was issued.
    if (e?.status === 404) return null;
    throw e;
  });

  if (!u) return null;

  const data = {
    email: u.primaryEmailAddress?.emailAddress ?? "",
    firstName: u.firstName,
    lastName: u.lastName,
    imageUrl: u.imageUrl,
  };

  return prisma.user.upsert({
    where: { id },
    create: { id, ...data },
    update: data,
  });
}

/**
 * Remove a user and everything they own.
 * The row's foreign keys cascade; the photos do not,
 * so they go first.
 */
export async function deleteUser(id: string) {
  // Uploads need this token, so without it there are no photos to remove.
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    let cursor: string | undefined;

    do {
      const page = await list({
        prefix: `food/${id}/`,
        cursor,
      });

      if (page.blobs.length) {
        await del(page.blobs.map((b) => b.url));
      }

      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  }

  await prisma.user.deleteMany({
    where: { id },
  });
}