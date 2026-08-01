import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";
import { computePaymentStatus } from "@/lib/utils";

const schema = z.object({
  amountPaid: z.number().min(0),
  paymentMode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CHEQUE", "ONLINE"]).optional(),
  transactionRef: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  paidDate: z.string().optional(),
  lateFeeAmount: z.number().min(0).optional(),
  discountAmount: z.number().min(0).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { tenant: { include: { property: true } } },
  });

  if (!payment || payment.tenant.property.ownerId !== session.user.id) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid data" }, { status: 400 });
  }

  const { amountPaid, lateFeeAmount, discountAmount, paidDate, ...rest } = parsed.data;

  const newLateFee = lateFeeAmount ?? payment.lateFeeAmount;
  const newDiscount = discountAmount ?? payment.discountAmount;
  const newTotalDue = payment.rentAmount + newLateFee - newDiscount;
  const newBalance = Math.max(0, newTotalDue - amountPaid);

  // Compute new status using business rules
  const newStatus = computePaymentStatus(amountPaid, newTotalDue, payment.dueDate);

  const updated = await prisma.payment.update({
    where: { id },
    data: {
      ...rest,
      amountPaid,
      lateFeeAmount: newLateFee,
      discountAmount: newDiscount,
      totalDue: newTotalDue,
      balance: newBalance,
      status: newStatus,
      paidDate: paidDate ? new Date(paidDate) : (newStatus === "PAID" ? new Date() : payment.paidDate),
    },
  });

  // Log activity if payment completed
  if (newStatus === "PAID") {
    await prisma.activity.create({
      data: {
        userId: session.user.id,
        tenantId: payment.tenantId,
        type: "PAYMENT_RECEIVED",
        title: `Payment received from ${payment.tenant.name}`,
        description: `${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amountPaid)} collected`,
      },
    });
  }

  return NextResponse.json(updated);
}
