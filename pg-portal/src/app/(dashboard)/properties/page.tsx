import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PropertiesClient } from "./properties-client";

async function getProperties(userId: string) {
  const properties = await prisma.property.findMany({
    where: { ownerId: userId, isActive: true },
    include: {
      rooms: {
        include: {
          tenants: { where: { status: "ACTIVE" } },
          _count: { select: { tenants: { where: { status: "ACTIVE" } } } },
        },
      },
      tenants: {
        where: { status: "ACTIVE" },
        include: {
          payments: {
            where: {
              dueDate: {
                gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                lte: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return properties.map((p) => {
    const totalRooms = p.rooms.length;
    const occupiedRooms = p.rooms.filter((r) => r.status === "OCCUPIED").length;
    const occupancyPct = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const monthlyRevenue = p.tenants.reduce((s, t) => s + t.monthlyRent, 0);
    const pendingRent = p.tenants.reduce((sum, t) => {
      const pending = t.payments
        .filter((pay) => pay.status !== "PAID" && pay.status !== "WAIVED")
        .reduce((s, pay) => s + pay.balance, 0);
      return sum + pending;
    }, 0);

    return {
      id: p.id,
      name: p.name,
      address: p.address,
      city: p.city,
      state: p.state,
      pincode: p.pincode,
      description: p.description,
      image: p.image,
      totalRooms,
      occupiedRooms,
      vacantRooms: p.rooms.filter((r) => r.status === "AVAILABLE").length,
      occupancyPct,
      activeTenants: p.tenants.length,
      monthlyRevenue,
      pendingRent,
      createdAt: p.createdAt.toISOString(),
    };
  });
}

export default async function PropertiesPage() {
  const session = await auth();
  const properties = await getProperties(session!.user.id);
  return <PropertiesClient properties={properties} userRole={session!.user.role} />;
}
