import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TenantsClient } from "./tenants-client";

async function getTenants(userId: string) {
  const tenants = await prisma.tenant.findMany({
    where: { property: { ownerId: userId } },
    include: {
      property: { select: { id: true, name: true } },
      room: { select: { id: true, roomNumber: true, floor: true } },
      payments: {
        orderBy: { dueDate: "desc" },
        take: 1, // Latest payment for status
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Compute outstanding balance across all unpaid payments
  const allPayments = await prisma.payment.findMany({
    where: {
      tenant: { property: { ownerId: userId } },
      status: { not: "PAID" },
    },
    select: { tenantId: true, balance: true },
  });

  const balanceMap = allPayments.reduce<Record<string, number>>((acc, p) => {
    acc[p.tenantId] = (acc[p.tenantId] ?? 0) + p.balance;
    return acc;
  }, {});

  return tenants.map((t) => ({
    id: t.id,
    name: t.name,
    email: t.email,
    phone: t.phone,
    photo: t.photo,
    roomNumber: t.room.roomNumber,
    roomId: t.room.id,
    floor: t.room.floor,
    propertyId: t.property.id,
    propertyName: t.property.name,
    moveInDate: t.moveInDate.toISOString(),
    agreementExpiry: t.agreementExpiry?.toISOString() ?? null,
    monthlyRent: t.monthlyRent,
    securityDeposit: t.securityDeposit,
    dueDay: t.dueDay,
    status: t.status as string,
    occupation: t.occupation,
    company: t.company,
    outstandingBalance: balanceMap[t.id] ?? 0,
    latestPaymentStatus: t.payments[0]?.status ?? null,
  }));
}

export default async function TenantsPage() {
  const session = await auth();
  const tenants = await getTenants(session!.user.id);
  return <TenantsClient tenants={tenants} userRole={session!.user.role} />;
}
