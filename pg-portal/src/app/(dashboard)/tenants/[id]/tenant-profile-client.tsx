"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft, Edit, Phone, Mail, Building2, Home, Calendar,
  FileText, Shield, Briefcase, AlertCircle, CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate, getInitials, getStatusColor, cn } from "@/lib/utils";

interface Payment {
  id: string; rentAmount: number; lateFeeAmount: number; totalDue: number;
  amountPaid: number; balance: number; status: string;
  dueDate: string; paidDate?: string | null; paymentMode?: string | null; notes?: string | null;
}

interface TenantProfileClientProps {
  tenant: {
    id: string; name: string; email?: string | null; phone: string; alternatePhone?: string | null;
    photo?: string | null; occupation?: string | null; company?: string | null;
    emergencyContact?: string | null; emergencyPhone?: string | null;
    status: string; notes?: string | null;
    monthlyRent: number; securityDeposit: number; depositPaid: number; dueDay: number;
    moveInDate: string; moveOutDate?: string | null; agreementExpiry?: string | null;
    idProofType?: string | null; idProofNumber?: string | null;
    property: { id: string; name: string; city: string };
    room: { id: string; roomNumber: string; floor: number };
    payments: Payment[];
    leaseAgreement?: { startDate: string; endDate: string; monthlyRent: number; isSigned: boolean } | null;
  };
  userRole: string;
}

function InfoRow({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: React.ElementType }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      {Icon && <Icon className="h-4 w-4 text-[#9CA3AF] mt-0.5 shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-[#9CA3AF] uppercase tracking-wider">{label}</p>
        <p className="text-sm text-[#111827] dark:text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export function TenantProfileClient({ tenant, userRole }: TenantProfileClientProps) {
  const canEdit = ["OWNER", "MANAGER"].includes(userRole);
  const outstanding = tenant.payments.filter(p => p.status !== "PAID" && p.status !== "WAIVED").reduce((s, p) => s + p.balance, 0);
  const totalPaid = tenant.payments.filter(p => p.status === "PAID").reduce((s, p) => s + p.amountPaid, 0);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link href="/tenants" className="flex items-center gap-1 text-sm text-[#6B7280] hover:text-[#111827] dark:hover:text-white transition-colors">
          <ChevronLeft className="h-4 w-4" /> Tenants
        </Link>
        <span className="text-[#E5E7EB]">/</span>
        <span className="text-sm font-medium text-[#111827] dark:text-white">{tenant.name}</span>
      </div>

      {/* Profile header card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={tenant.photo ?? undefined} alt={tenant.name} />
                <AvatarFallback className="text-lg">{getInitials(tenant.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-[#111827] dark:text-white">{tenant.name}</h1>
                  <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", getStatusColor(tenant.status))}>
                    {tenant.status.replace("_", " ")}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 mt-2 text-sm text-[#6B7280]">
                  {tenant.phone && (
                    <a href={`tel:${tenant.phone}`} className="flex items-center gap-1 hover:text-[#EF4444]">
                      <Phone className="h-3.5 w-3.5" /> {tenant.phone}
                    </a>
                  )}
                  {tenant.email && (
                    <a href={`mailto:${tenant.email}`} className="flex items-center gap-1 hover:text-[#EF4444]">
                      <Mail className="h-3.5 w-3.5" /> {tenant.email}
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" /> {tenant.property.name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Home className="h-3.5 w-3.5" /> Room {tenant.room.roomNumber}
                  </span>
                </div>
                {tenant.occupation && (
                  <p className="text-xs text-[#9CA3AF] mt-1">
                    {tenant.occupation}{tenant.company && ` · ${tenant.company}`}
                  </p>
                )}
              </div>
              {canEdit && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/tenants/${tenant.id}/edit`}>
                    <Edit className="h-4 w-4" /> Edit
                  </Link>
                </Button>
              )}
            </div>

            {/* Financial summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-5 border-t border-[#E5E7EB] dark:border-gray-800">
              {[
                { label: "Monthly Rent", value: formatCurrency(tenant.monthlyRent), color: "text-[#111827] dark:text-white" },
                { label: "Security Deposit", value: formatCurrency(tenant.securityDeposit), color: "text-[#111827] dark:text-white" },
                { label: "Total Collected", value: formatCurrency(totalPaid), color: "text-emerald-600" },
                { label: "Outstanding", value: outstanding > 0 ? formatCurrency(outstanding) : "Nil", color: outstanding > 0 ? "text-[#EF4444]" : "text-emerald-600" },
              ].map((item) => (
                <div key={item.label} className="text-center rounded-xl bg-[#F9FAFB] dark:bg-gray-800 p-3">
                  <p className="text-[11px] text-[#9CA3AF] uppercase tracking-wider">{item.label}</p>
                  <p className={cn("text-base font-bold mt-1", item.color)}>{item.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Personal info */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-[#F3F4F6] dark:divide-gray-800">
              <InfoRow label="Email" value={tenant.email} icon={Mail} />
              <InfoRow label="Phone" value={tenant.phone} icon={Phone} />
              <InfoRow label="Alt. Phone" value={tenant.alternatePhone} icon={Phone} />
              <InfoRow label="Occupation" value={tenant.occupation} icon={Briefcase} />
              <InfoRow label="Company" value={tenant.company} icon={Building2} />
              {tenant.idProofType && <InfoRow label="ID Proof" value={`${tenant.idProofType}: ${tenant.idProofNumber ?? "N/A"}`} icon={Shield} />}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lease info */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Lease Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-[#F3F4F6] dark:divide-gray-800">
              <InfoRow label="Move-in Date" value={formatDate(tenant.moveInDate)} icon={Calendar} />
              <InfoRow label="Agreement Expiry" value={tenant.agreementExpiry ? formatDate(tenant.agreementExpiry) : undefined} icon={FileText} />
              <InfoRow label="Move-out Date" value={tenant.moveOutDate ? formatDate(tenant.moveOutDate) : undefined} icon={Calendar} />
              <InfoRow label="Rent Due Day" value={`Day ${tenant.dueDay} of month`} icon={Calendar} />
              <InfoRow label="Deposit Paid" value={formatCurrency(tenant.depositPaid)} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Emergency contact */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Emergency Contact</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-[#F3F4F6] dark:divide-gray-800">
              <InfoRow label="Name" value={tenant.emergencyContact} icon={Shield} />
              <InfoRow label="Phone" value={tenant.emergencyPhone} icon={Phone} />
              {tenant.notes && (
                <div className="py-2">
                  <p className="text-[11px] text-[#9CA3AF] uppercase tracking-wider mb-1">Notes</p>
                  <p className="text-sm text-[#6B7280] dark:text-gray-400">{tenant.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Payment history */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {tenant.payments.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-8 w-8 text-[#E5E7EB] mb-2" />
                <p className="text-sm text-[#6B7280]">No payment records yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm" role="table">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] dark:border-gray-800">
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Due Date</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Rent</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Late Fee</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Total Due</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Paid</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Balance</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Status</th>
                      <th className="pb-2 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Paid Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenant.payments.map((payment) => (
                      <tr key={payment.id} className="border-b border-[#F3F4F6] dark:border-gray-800 hover:bg-[#F9FAFB] dark:hover:bg-gray-800/50">
                        <td className="py-2.5 text-[#111827] dark:text-white">{formatDate(payment.dueDate)}</td>
                        <td className="py-2.5 text-[#111827] dark:text-white">{formatCurrency(payment.rentAmount)}</td>
                        <td className="py-2.5 text-amber-600">{payment.lateFeeAmount > 0 ? formatCurrency(payment.lateFeeAmount) : "—"}</td>
                        <td className="py-2.5 font-medium text-[#111827] dark:text-white">{formatCurrency(payment.totalDue)}</td>
                        <td className="py-2.5 text-emerald-600">{payment.amountPaid > 0 ? formatCurrency(payment.amountPaid) : "—"}</td>
                        <td className="py-2.5">
                          <span className={cn("font-medium", payment.balance > 0 ? "text-[#EF4444]" : "text-emerald-600")}>
                            {payment.balance > 0 ? formatCurrency(payment.balance) : "—"}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", getStatusColor(payment.status))}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-[#6B7280]">{payment.paidDate ? formatDate(payment.paidDate) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
