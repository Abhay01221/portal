import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  lateFeeGracePeriodDays: z.number().min(0).max(30),
  lateFeeFlat: z.number().min(0),
  lateFeeRecurringAmount: z.number().min(0),
  lateFeeRecurringUnit: z.enum(["DAILY", "WEEKLY"]),
  gstEnabled: z.boolean(),
  gstRate: z.number().min(0).max(100),
  reminderDaysBefore: z.string(),
  reminderDaysAfter: z.string(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "OWNER") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid data" }, { status: 400 });
  }

  // Prisma 7: use undefined for nullable unique field in where clause
  // Global setting has no propertyId — use a find-then-upsert pattern
  const existing = await prisma.setting.findFirst({ where: { propertyId: undefined } });

  const setting = existing
    ? await prisma.setting.update({ where: { id: existing.id }, data: parsed.data })
    : await prisma.setting.create({ data: { ...parsed.data } });

  return NextResponse.json(setting);
}
