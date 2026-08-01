import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PaymentsClient } from "./payments-client";
import { startOfMonth, endOfMonth } from "date-fns";

async function getPaymentsData(userId: string) {
  const now = new Date();

  const [payments, properties] = await Promise.all([
    prisma.payment.findMany({
      where: { tenant: { property: { ownerId: userId } } },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
            photo: true,
            property: { select: { id: true, name: true } },
            room: { select: { id: true, roomNumber: true } },
          },
        },
      },
      orderBy: { dueDate: "desc" },
    }),
    prisma.property.findMany({
      where: { ownerId: userId },
      select: { id: true, name: true },
    }),
  ]);

  // Overview stats (current month)
  const currentMonth = payments.filter((p) => {
    const due = new Date(p.dueDate);
    return due >= startOfMonth(now) && due <= endOfMonth(now);
  });

  const collectedThisMonth = currentMonth.reduce((s, p) => s + p.amountPaid, 0);
  const totalDueThisMonth = currentMonth.reduce((s, p) => s + p.totalDue, 0);
  const pendingThisMonth = totalDueThisMonth - collectedThisMonth;
  const overduePayments = payments.filter((p) => p.status === "OVERDUE");
  const overdueAmount = overduePayments.reduce((s, p) => s + p.balance, 0);
  const upcomingPayments = payments.filter((p) => p.status === "UPCOMING");

  return {
    payments: payments.map((p) => ({
      id: p.id,
      tenantId: p.tenant.id,
      tenantName: p.tenant.name,
      tenantPhone: p.tenant.phone,
      tenantPhoto: p.tenant.photo,
      propertyId: p.tenant.property.id,
      propertyName: p.tenant.property.name,
      roomNumber: p.tenant.room.roomNumber,
      rentAmount: p.rentAmount,
      lateFeeAmount: p.lateFeeAmount,
      discountAmount: p.discountAmount,
      totalDue: p.totalDue,
      amountPaid: p.amountPaid,
      balance: p.balance,
      status: p.status as string,
      dueDate: p.dueDate.toISOString(),
      paidDate: p.paidDate?.toISOString() ?? null,
      paymentMode: p.paymentMode as string | null,
      transactionRef: p.transactionRef,
      notes: p.notes,
    })),
    overview: {
      collectedThisMonth,
      pendingThisMonth,
      overdueAmount,
      overdueCount: overduePayments.length,
      upcomingCount: upcomingPayments.length,
      collectionRate: totalDueThisMonth > 0 ? Math.round((collectedThisMonth / totalDueThisMonth) * 100) : 0,
    },
    properties: properties.map((p) => ({ id: p.id, name: p.name })),
  };
}

export default async function PaymentsPage() {
  const session = await auth();
  const data = await getPaymentsData(session!.user.id);
  return <PaymentsClient data={data} userRole={session!.user.role} />;
}
