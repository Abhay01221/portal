import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { TenantProfileClient } from "./tenant-profile-client";

export default async function TenantProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      property: true,
      room: true,
      leaseAgreements: { orderBy: { createdAt: "desc" }, take: 1 },
      payments: { orderBy: { dueDate: "desc" }, take: 24 },
    },
  });

  if (!tenant || tenant.property.ownerId !== session!.user.id) notFound();

  return (
    <TenantProfileClient
      tenant={{
        id: tenant.id,
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        alternatePhone: tenant.alternatePhone,
        photo: tenant.photo,
        occupation: tenant.occupation,
        company: tenant.company,
        emergencyContact: tenant.emergencyContact,
        emergencyPhone: tenant.emergencyPhone,
        status: tenant.status as string,
        notes: tenant.notes,
        monthlyRent: tenant.monthlyRent,
        securityDeposit: tenant.securityDeposit,
        depositPaid: tenant.depositPaid,
        dueDay: tenant.dueDay,
        moveInDate: tenant.moveInDate.toISOString(),
        moveOutDate: tenant.moveOutDate?.toISOString() ?? null,
        agreementExpiry: tenant.agreementExpiry?.toISOString() ?? null,
        idProofType: tenant.idProofType,
        idProofNumber: tenant.idProofNumber,
        property: { id: tenant.property.id, name: tenant.property.name, city: tenant.property.city },
        room: { id: tenant.room.id, roomNumber: tenant.room.roomNumber, floor: tenant.room.floor },
        payments: tenant.payments.map((p) => ({
          id: p.id,
          rentAmount: p.rentAmount,
          lateFeeAmount: p.lateFeeAmount,
          totalDue: p.totalDue,
          amountPaid: p.amountPaid,
          balance: p.balance,
          status: p.status as string,
          dueDate: p.dueDate.toISOString(),
          paidDate: p.paidDate?.toISOString() ?? null,
          paymentMode: p.paymentMode as string | null,
          notes: p.notes,
        })),
        leaseAgreement: tenant.leaseAgreements[0]
          ? {
              startDate: tenant.leaseAgreements[0].startDate.toISOString(),
              endDate: tenant.leaseAgreements[0].endDate.toISOString(),
              monthlyRent: tenant.leaseAgreements[0].monthlyRent,
              isSigned: tenant.leaseAgreements[0].isSigned,
            }
          : null,
      }}
      userRole={session!.user.role}
    />
  );
}
