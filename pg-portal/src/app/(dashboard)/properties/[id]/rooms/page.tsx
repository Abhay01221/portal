import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { RoomsClient } from "./rooms-client";

export default async function PropertyRoomsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  const property = await prisma.property.findUnique({
    where: { id, ownerId: session!.user.id },
    include: {
      rooms: {
        include: {
          beds: true,
          tenants: {
            where: { status: { in: ["ACTIVE", "NOTICE_PERIOD"] } },
            select: { id: true, name: true, photo: true, status: true, monthlyRent: true },
          },
        },
        orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
      },
    },
  });

  if (!property) notFound();

  const rooms = property.rooms.map((r) => ({
    id: r.id,
    roomNumber: r.roomNumber,
    floor: r.floor,
    capacity: r.capacity,
    monthlyRent: r.monthlyRent,
    deposit: r.deposit,
    amenities: r.amenities,
    status: r.status as string,
    occupants: r.tenants.map((t) => ({ id: t.id, name: t.name, photo: t.photo, status: t.status as string })),
    bedCount: r.beds.length,
  }));

  return (
    <RoomsClient
      property={{ id: property.id, name: property.name, city: property.city }}
      rooms={rooms}
      userRole={session!.user.role}
    />
  );
}
