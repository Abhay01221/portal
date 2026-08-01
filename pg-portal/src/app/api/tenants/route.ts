import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional().nullable(),
  alternatePhone: z.string().optional().nullable(),
  propertyId: z.string(),
  roomId: z.string(),
  monthlyRent: z.number().min(0),
  securityDeposit: z.number().min(0).default(0),
  depositPaid: z.number().min(0).default(0),
  dueDay: z.number().min(1).max(28).default(1),
  moveInDate: z.string(),
  agreementExpiry: z.string().optional().nullable(),
  occupation: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  emergencyPhone: z.string().optional().nullable(),
  idProofType: z.string().optional().nullable(),
  idProofNumber: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !["OWNER", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid data", errors: parsed.error.flatten() }, { status: 400 });
  }

  const { propertyId, roomId, moveInDate, agreementExpiry, ...rest } = parsed.data;

  // Verify property belongs to this owner
  const property = await prisma.property.findUnique({ where: { id: propertyId, ownerId: session.user.id } });
  if (!property) return NextResponse.json({ message: "Property not found" }, { status: 404 });

  const tenant = await prisma.tenant.create({
    data: {
      ...rest,
      propertyId,
      roomId,
      email: rest.email || null,
      moveInDate: new Date(moveInDate),
      agreementExpiry: agreementExpiry ? new Date(agreementExpiry) : null,
    },
  });

  // Update room status to OCCUPIED if it was AVAILABLE
  await prisma.room.updateMany({
    where: { id: roomId, status: "AVAILABLE" },
    data: { status: "OCCUPIED" },
  });

  // Log activity
  await prisma.activity.create({
    data: {
      userId: session.user.id,
      tenantId: tenant.id,
      type: "TENANT_ADDED",
      title: `New tenant: ${tenant.name}`,
      description: `Moved into Room, ${property.name}`,
    },
  });

  return NextResponse.json(tenant, { status: 201 });
}
