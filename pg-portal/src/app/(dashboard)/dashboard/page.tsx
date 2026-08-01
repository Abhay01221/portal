import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "./dashboard-client";
import { startOfMonth, endOfMonth, subMonths } from "date-fns";

async function getDashboardData(userId: string) {
  // Fetch all data in parallel
  const [properties, rooms, tenants, currentMonthPayments, allPayments, recentActivities] =
    await Promise.all([
      prisma.property.findMany({ where: { ownerId: userId, isActive: true } }),
      prisma.room.findMany({
        where: { property: { ownerId: userId } },
      }),
      prisma.tenant.findMany({
        where: { property: { ownerId: userId } },
        include: { room: true, property: true },
      }),
      // Current month payments
      prisma.payment.findMany({
        where: {
          tenant: { property: { ownerId: userId } },
          dueDate: {
            gte: startOfMonth(new Date()),
            lte: endOfMonth(new Date()),
          },
        },
      }),
      // Last 6 months for chart
      prisma.payment.findMany({
        where: {
          tenant: { property: { ownerId: userId } },
          dueDate: {
            gte: startOfMonth(subMonths(new Date(), 5)),
          },
        },
      }),
      prisma.activity.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { tenant: { select: { name: true } } },
      }),
    ]);

  // Stat computations
  const totalProperties = properties.length;
  const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED").length;
  const vacantRooms = rooms.filter((r) => r.status === "AVAILABLE").length;
  const totalTenants = tenants.filter((t) => t.status === "ACTIVE").length;

  const collectedThisMonth = currentMonthPayments
    .reduce((sum, p) => sum + p.amountPaid, 0);
  const totalDueThisMonth = currentMonthPayments
    .reduce((sum, p) => sum + p.totalDue, 0);
  const pendingThisMonth = totalDueThisMonth - collectedThisMonth;

  const overduePayments = allPayments.filter((p) => p.status === "OVERDUE");
  const overdueAmount = overduePayments.reduce((sum, p) => sum + p.balance, 0);
  const upcomingPayments = allPayments.filter((p) => p.status === "UPCOMING");

  const collectionRate =
    totalDueThisMonth > 0
      ? Math.round((collectedThisMonth / totalDueThisMonth) * 100)
      : 0;

  // Monthly chart data (last 6 months)
  const chartData = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = startOfMonth(subMonths(new Date(), i));
    const monthEnd = endOfMonth(subMonths(new Date(), i));
    const monthPayments = allPayments.filter((p) => {
      const due = new Date(p.dueDate);
      return due >= monthStart && due <= monthEnd;
    });
    chartData.push({
      month: monthStart.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      revenue: monthPayments.reduce((s, p) => s + p.totalDue, 0),
      collected: monthPayments.reduce((s, p) => s + p.amountPaid, 0),
    });
  }

  return {
    stats: {
      totalProperties,
      occupiedRooms,
      vacantRooms,
      totalRooms: rooms.length,
      totalTenants,
      collectedThisMonth,
      pendingThisMonth,
      overdueAmount,
      overdueCount: overduePayments.length,
      upcomingCount: upcomingPayments.length,
      collectionRate,
      monthlyRevenue: totalDueThisMonth,
    },
    chartData,
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      type: a.type,
      title: a.title,
      description: a.description,
      tenantName: a.tenant?.name,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}

export default async function DashboardPage() {
  const session = await auth();
  let data;
  try {
    data = await getDashboardData(session!.user.id);
  } catch {
    data = {
      stats: {
        totalProperties: 0,
        occupiedRooms: 0,
        vacantRooms: 0,
        totalRooms: 0,
        totalTenants: 0,
        collectedThisMonth: 0,
        pendingThisMonth: 0,
        overdueAmount: 0,
        overdueCount: 0,
        upcomingCount: 0,
        collectionRate: 0,
        monthlyRevenue: 0,
      },
      chartData: [],
      recentActivities: [],
    };
  }
  return <DashboardClient data={data} userName={session!.user.name ?? "Owner"} />;
}
