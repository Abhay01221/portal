import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TenantFormClient } from "../tenant-form-client";

export default async function NewTenantPage() {
  const session = await auth();
  if (!["OWNER", "MANAGER"].includes(session!.user.role)) redirect("/tenants");

  const properties = await prisma.property.findMany({
    where: { ownerId: session!.user.id, isActive: true },
    include: {
      rooms: {
        where: { status: { in: ["AVAILABLE", "OCCUPIED"] } },
        orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
      },
    },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Add Tenant</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Add a new tenant and assign them to a room.</p>
      </div>
      <TenantFormClient
        mode="create"
        properties={properties.map((p) => ({
          id: p.id,
          name: p.name,
          rooms: p.rooms.map((r) => ({ id: r.id, roomNumber: r.roomNumber, floor: r.floor, monthlyRent: r.monthlyRent, status: r.status as string })),
        }))}
      />
    </div>
  );
}
