import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  roomNumber: z.string().min(1),
  floor: z.number().min(0).max(50),
  capacity: z.number().min(1).max(10),
  monthlyRent: z.number().min(0),
  deposit: z.number().min(0).default(0),
  status: z.enum(["AVAILABLE", "OCCUPIED", "MAINTENANCE"]).default("AVAILABLE"),
  amenities: z.array(z.string()).default([]),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!["OWNER", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id: propertyId } = await params;
  const property = await prisma.property.findUnique({ where: { id: propertyId, ownerId: session.user.id } });
  if (!property) return NextResponse.json({ message: "Property not found" }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Invalid data" }, { status: 400 });

  const room = await prisma.room.create({
    data: { ...parsed.data, propertyId },
  });

  // Auto-create beds based on capacity
  if (parsed.data.capacity > 1) {
    await prisma.bed.createMany({
      data: Array.from({ length: parsed.data.capacity }, (_, i) => ({
        roomId: room.id,
        bedLabel: String.fromCharCode(65 + i),
      })),
    });
  }

  return NextResponse.json(room, { status: 201 });
}
