"use server";

import { revalidatePath } from "next/cache";
import { packageReviewSchema } from "@/lib/validations";
import { hasDatabaseUrl, prisma } from "@/lib/prisma";

export type ActionResult = {
  ok: boolean;
  message?: string;
};

export async function createPackageReview(
  raw: unknown,
): Promise<ActionResult> {
  const parsed = packageReviewSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "validation" };
  }

  if (!hasDatabaseUrl()) {
    return { ok: false, message: "database" };
  }

  try {
    const pkg = await prisma.tourPackage.findFirst({
      where: {
        OR: [{ id: parsed.data.packageId }, { slug: parsed.data.packageId }],
        published: true,
      },
      select: { id: true, slug: true },
    });

    if (!pkg) {
      return { ok: false, message: "not_found" };
    }

    await prisma.packageReview.create({
      data: {
        packageId: pkg.id,
        authorName: parsed.data.authorName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        approved: true,
      },
    });

    revalidatePath("/packages");
    revalidatePath(`/packages/${pkg.slug}`);
    return { ok: true };
  } catch {
    return { ok: false, message: "server" };
  }
}
