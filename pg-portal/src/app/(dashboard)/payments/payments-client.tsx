"use client";
import React, { useState, useMemo } from "react";
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getFilteredRowModel, getPaginationRowModel,
  flexRender, type ColumnDef, type SortingState,
} from "@tanstack/react-table";
import { motion } from "framer-motion";
import {
  Search, ChevronUp, ChevronDown, ChevronsUpDown,
  CreditCard, CheckCircle2, Clock, AlertCircle, TrendingUp,
  MoreHorizontal, Check, Coins, Bell, ChevronLeft, ChevronRight,
  IndianRupee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate, getInitials, getStatusColor, cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { RecordPaymentDialog } from "./record-payment-dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Payment {
  id: string; tenantId: string; tenantName: string; tenantPhone: string;
  tenantPhoto?: string | null; propertyId: string; propertyName: string; roomNumber: string;
  rentAmount: number; lateFeeAmount: number; discountAmount: number;
  totalDue: number; amountPaid: number; balance: number;
  status: string; dueDate: string; paidDate?: string | null;
  paymentMode?: string | null; transactionRef?: string | null; notes?: string | null;
}

interface PaymentsClientProps {
  data: {
    payments: Payment[];
    overview: {
      collectedThisMonth: number; pendingThisMonth: number;
      overdueAmount: number; overdueCount: number;
      upcomingCount: number; collectionRate: number;
    };
    properties: { id: string; name: string }[];
  };
  userRole: string;
}

const overviewCards = (ov: PaymentsClientProps["data"]["overview"]) => [
  { title: "Collected This Month", value: formatCurrency(ov.collectedThisMonth), icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20", subtitle: `${ov.collectionRate}% collection rate` },
  { title: "Pending", value: formatCurrency(ov.pendingThisMonth), icon: Clock, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20", subtitle: "Yet to be collected" },
  { title: "Overdue", value: formatCurrency(ov.overdueAmount), icon: AlertCircle, color: "text-[#EF4444]", bg: "bg-[#FEF2F2] dark:bg-[#EF4444]/10", subtitle: `${ov.overdueCount} payments` },
  { title: "Upcoming (7d)", value: `${ov.upcomingCount} payments`, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20", subtitle: "Due within 7 days" },
];

export function PaymentsClient({ data, userRole }: PaymentsClientProps) {
  const canEdit = ["OWNER", "MANAGER", "ACCOUNTANT"].includes(userRole);
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([{ id: "dueDate", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [propertyFilter, setPropertyFilter] = useState("ALL");
  const [recordPaymentDialog, setRecordPaymentDialog] = useState<{ open: boolean; payment: Payment | null; mode: "full" | "partial" }>({ open: false, payment: null, mode: "full" });

  const filteredData = useMemo(() => {
    return data.payments.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (propertyFilter !== "ALL" && p.propertyId !== propertyFilter) return false;
      return true;
    });
  }, [data.payments, statusFilter, propertyFilter]);

  const markAsPaid = async (payment: Payment) => {
    const res = await fetch(`/api/payments/${payment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountPaid: payment.totalDue, paymentMode: "CASH", paidDate: new Date().toISOString() }),
    });
    if (res.ok) {
      toast({ title: "Payment marked as paid!", variant: "default" });
      router.refresh();
    } else {
      toast({ title: "Error", description: "Could not update payment." });
    }
  };

  const sendReminder = (payment: Payment) => {
    // Phase 3: real email/WhatsApp. For now just toast.
    console.log("Reminder stub:", payment.tenantId);
    toast({ title: "Reminder sent", description: `Reminder logged for ${payment.tenantName}. Email integration coming in Phase 3.` });
  };

  const columns: ColumnDef<Payment>[] = [
    {
      id: "tenant",
      header: "Tenant",
      accessorFn: (row) => row.tenantName,
      cell: ({ row }) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarImage src={row.original.tenantPhoto ?? undefined} />
            <AvatarFallback className="text-xs">{getInitials(row.original.tenantName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Link href={`/tenants/${row.original.tenantId}`} className="text-xs font-medium text-[#111827] dark:text-white hover:text-[#EF4444] truncate block transition-colors">
              {row.original.tenantName}
            </Link>
            <p className="text-[10px] text-[#9CA3AF] truncate">Room {row.original.roomNumber}</p>
          </div>
        </div>
      ),
    },
    {
      id: "property",
      header: "Property",
      accessorFn: (row) => row.propertyName,
      cell: ({ row }) => <span className="text-xs text-[#6B7280] truncate max-w-24 block">{row.original.propertyName}</span>,
    },
    {
      id: "totalDue",
      header: "Total Due",
      accessorFn: (row) => row.totalDue,
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-[#111827] dark:text-white">{formatCurrency(row.original.totalDue)}</p>
          {row.original.lateFeeAmount > 0 && <p className="text-[10px] text-amber-600">+{formatCurrency(row.original.lateFeeAmount)} fee</p>}
        </div>
      ),
      enableSorting: true,
    },
    {
      id: "amountPaid",
      header: "Paid",
      accessorFn: (row) => row.amountPaid,
      cell: ({ row }) => (
        <span className={cn("text-sm font-medium", row.original.amountPaid > 0 ? "text-emerald-600" : "text-[#9CA3AF]")}>
          {row.original.amountPaid > 0 ? formatCurrency(row.original.amountPaid) : "—"}
        </span>
      ),
      enableSorting: true,
    },
    {
      id: "balance",
      header: "Balance",
      accessorFn: (row) => row.balance,
      cell: ({ row }) => (
        <span className={cn("text-sm font-medium", row.original.balance > 0 ? "text-[#EF4444]" : "text-emerald-600")}>
          {row.original.balance > 0 ? formatCurrency(row.original.balance) : "—"}
        </span>
      ),
      enableSorting: true,
    },
    {
      id: "dueDate",
      header: "Due Date",
      accessorFn: (row) => row.dueDate,
      cell: ({ row }) => <span className="text-xs text-[#6B7280]">{formatDate(row.original.dueDate)}</span>,
      enableSorting: true,
    },
    {
      id: "paidDate",
      header: "Paid Date",
      accessorFn: (row) => row.paidDate ?? "",
      cell: ({ row }) => (
        <span className="text-xs text-[#6B7280]">
          {row.original.paidDate ? formatDate(row.original.paidDate) : "—"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.status,
      cell: ({ row }) => (
        <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", getStatusColor(row.original.status))}>
          {row.original.status}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const p = row.original;
        const canAct = p.status !== "PAID" && p.status !== "WAIVED";
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-gray-800 transition-colors" aria-label="Payment actions">
                <MoreHorizontal className="h-4 w-4 text-[#6B7280]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canAct && canEdit && (
                <>
                  <DropdownMenuItem onClick={() => markAsPaid(p)}>
                    <Check className="h-4 w-4" /> Mark as Paid
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setRecordPaymentDialog({ open: true, payment: p, mode: "partial" })}>
                    <Coins className="h-4 w-4" /> Record Partial
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={() => sendReminder(p)}>
                <Bell className="h-4 w-4" /> Send Reminder
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/tenants/${p.tenantId}`}>
                  <CreditCard className="h-4 w-4" /> View History
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    initialState: { pagination: { pageSize: 20 } },
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Payments</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">{data.payments.length} total records</p>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {overviewCards(data.overview).map((card, i) => (
          <motion.div key={card.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <Card>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-3">
                  <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", card.bg)}>
                    <card.icon className={cn("h-4.5 w-4.5", card.color)} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-wider">{card.title}</p>
                    <p className="text-lg font-bold text-[#111827] dark:text-white mt-0.5 leading-tight">{card.value}</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">{card.subtitle}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <Input placeholder="Search tenant, room..." value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} className="pl-9" aria-label="Search payments" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="PARTIAL">Partial</SelectItem>
            <SelectItem value="OVERDUE">Overdue</SelectItem>
            <SelectItem value="UPCOMING">Upcoming</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
          </SelectContent>
        </Select>
        <Select value={propertyFilter} onValueChange={setPropertyFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Property" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Properties</SelectItem>
            {data.properties.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-[#E5E7EB] dark:border-gray-800 bg-[#F9FAFB] dark:bg-gray-950">
                  {hg.headers.map((header) => (
                    <th key={header.id} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider whitespace-nowrap">
                      {!header.isPlaceholder && (
                        <div
                          className={cn("flex items-center gap-1", header.column.getCanSort() && "cursor-pointer select-none hover:text-[#111827] dark:hover:text-white")}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            header.column.getIsSorted() === "asc" ? <ChevronUp className="h-3 w-3" /> :
                            header.column.getIsSorted() === "desc" ? <ChevronDown className="h-3 w-3" /> :
                            <ChevronsUpDown className="h-3 w-3 opacity-40" />
                          )}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <IndianRupee className="h-10 w-10 text-[#E5E7EB] dark:text-gray-700" />
                      <p className="text-sm font-medium text-[#6B7280]">No payments found</p>
                      <p className="text-xs text-[#9CA3AF]">{globalFilter ? "Try adjusting your filters" : "Payment records will appear here"}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.015 }}
                    className="border-b border-[#F3F4F6] dark:border-gray-800 hover:bg-[#F9FAFB] dark:hover:bg-gray-800/50 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {table.getPageCount() > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#E5E7EB] dark:border-gray-800">
            <p className="text-xs text-[#6B7280]">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} · {filteredData.length} records
            </p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Record payment dialog */}
      <RecordPaymentDialog
        open={recordPaymentDialog.open}
        payment={recordPaymentDialog.payment}
        mode={recordPaymentDialog.mode}
        onClose={() => setRecordPaymentDialog({ open: false, payment: null, mode: "full" })}
        onSuccess={() => { router.refresh(); setRecordPaymentDialog({ open: false, payment: null, mode: "full" }); }}
      />
    </div>
  );
}
