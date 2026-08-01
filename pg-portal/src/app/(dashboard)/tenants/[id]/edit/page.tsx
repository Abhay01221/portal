import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { TenantFormClient } from "../../tenant-form-client";

export default async function EditTenantPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!["OWNER", "MANAGER"].includes(session!.user.role)) redirect("/tenants");

  const { id } = await params;
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      property: true,
      room: true,
    },
  });

  if (!tenant || tenant.property.ownerId !== session!.user.id) notFound();

  const properties = await prisma.property.findMany({
    where: { ownerId: session!.user.id, isActive: true },
    include: {
      rooms: { orderBy: [{ floor: "asc" }, { roomNumber: "asc" }] },
    },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Edit Tenant</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Update {tenant.name}&apos;s details.</p>
      </div>
      <TenantFormClient
        mode="edit"
        tenantId={id}
        properties={properties.map((p) => ({
          id: p.id,
          name: p.name,
          rooms: p.rooms.map((r) => ({ id: r.id, roomNumber: r.roomNumber, floor: r.floor, monthlyRent: r.monthlyRent, status: r.status as string })),
        }))}
        defaultValues={{
          name: tenant.name,
          phone: tenant.phone,
          email: tenant.email ?? "",
          alternatePhone: tenant.alternatePhone ?? "",
          propertyId: tenant.propertyId,
          roomId: tenant.roomId,
          monthlyRent: tenant.monthlyRent,
          securityDeposit: tenant.securityDeposit,
          depositPaid: tenant.depositPaid,
          dueDay: tenant.dueDay,
          moveInDate: tenant.moveInDate.toISOString().split("T")[0],
          agreementExpiry: tenant.agreementExpiry?.toISOString().split("T")[0] ?? "",
          occupation: tenant.occupation ?? "",
          company: tenant.company ?? "",
          emergencyContact: tenant.emergencyContact ?? "",
          emergencyPhone: tenant.emergencyPhone ?? "",
          idProofType: tenant.idProofType ?? "",
          idProofNumber: tenant.idProofNumber ?? "",
          notes: tenant.notes ?? "",
        }}
      />
    </div>
  );
}
