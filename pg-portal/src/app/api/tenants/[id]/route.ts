import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  email: z.string().email().optional().nullable(),
  alternatePhone: z.string().optional().nullable(),
  occupation: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  emergencyPhone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  monthlyRent: z.number().min(0).optional(),
  dueDay: z.number().min(1).max(28).optional(),
  agreementExpiry: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE", "NOTICE_PERIOD"]).optional(),
  idProofType: z.string().optional().nullable(),
  idProofNumber: z.string().optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !["OWNER", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: { property: true },
  });

  if (!tenant || tenant.property.ownerId !== session.user.id) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid data" }, { status: 400 });
  }

  const { agreementExpiry, ...rest } = parsed.data;
  const updated = await prisma.tenant.update({
    where: { id },
    data: {
      ...rest,
      agreementExpiry: agreementExpiry ? new Date(agreementExpiry) : undefined,
    },
  });

  return NextResponse.json(updated);
}
