"use client";
import React, { useState, useMemo } from "react";
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getFilteredRowModel, getPaginationRowModel,
  flexRender, type ColumnDef, type SortingState, type VisibilityState,
} from "@tanstack/react-table";
import { motion } from "framer-motion";
import {
  Plus, Search, ChevronUp, ChevronDown, ChevronsUpDown,
  Eye, Edit, MoreHorizontal, Users,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel, DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate, getInitials, getStatusColor, cn } from "@/lib/utils";

interface Tenant {
  id: string; name: string; email?: string | null; phone: string; photo?: string | null;
  roomNumber: string; roomId: string; floor: number;
  propertyId: string; propertyName: string;
  moveInDate: string; agreementExpiry?: string | null;
  monthlyRent: number; securityDeposit: number; dueDay: number;
  status: string; occupation?: string | null; company?: string | null;
  outstandingBalance: number; latestPaymentStatus?: string | null;
}

interface TenantsClientProps {
  tenants: Tenant[];
  userRole: string;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", getStatusColor(status))}>
      {status.replace("_", " ")}
    </span>
  );
}

export function TenantsClient({ tenants, userRole }: TenantsClientProps) {
  const canEdit = ["OWNER", "MANAGER"].includes(userRole);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [propertyFilter, setPropertyFilter] = useState("ALL");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  // Get unique properties for filter
  const properties = useMemo(() => {
    const map = new Map<string, string>();
    tenants.forEach((t) => map.set(t.propertyId, t.propertyName));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [tenants]);

  // Filtered data
  const filteredData = useMemo(() => {
    return tenants.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (propertyFilter !== "ALL" && t.propertyId !== propertyFilter) return false;
      return true;
    });
  }, [tenants, statusFilter, propertyFilter]);

  const columns: ColumnDef<Tenant>[] = [
    {
      id: "tenant",
      header: "Tenant",
      accessorFn: (row) => row.name,
      cell: ({ row }) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage src={row.original.photo ?? undefined} alt={row.original.name} />
            <AvatarFallback className="text-xs">{getInitials(row.original.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Link href={`/tenants/${row.original.id}`} className="text-sm font-medium text-[#111827] dark:text-white hover:text-[#EF4444] transition-colors truncate block">
              {row.original.name}
            </Link>
            <p className="text-[11px] text-[#9CA3AF] truncate">{row.original.phone}</p>
          </div>
        </div>
      ),
      enableSorting: true,
    },
    {
      id: "room",
      header: "Room",
      accessorFn: (row) => row.roomNumber,
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-[#111827] dark:text-white">Room {row.original.roomNumber}</p>
          <p className="text-[11px] text-[#9CA3AF]">{row.original.propertyName}</p>
        </div>
      ),
    },
    {
      id: "rent",
      header: "Monthly Rent",
      accessorFn: (row) => row.monthlyRent,
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-[#111827] dark:text-white">{formatCurrency(row.original.monthlyRent)}</p>
          <p className="text-[11px] text-[#9CA3AF]">Due day {row.original.dueDay}</p>
        </div>
      ),
      enableSorting: true,
    },
    {
      id: "moveIn",
      header: "Move-in",
      accessorFn: (row) => row.moveInDate,
      cell: ({ row }) => (
        <div>
          <p className="text-sm text-[#111827] dark:text-white">{formatDate(row.original.moveInDate)}</p>
          {row.original.agreementExpiry && (
            <p className="text-[11px] text-[#9CA3AF]">Exp: {formatDate(row.original.agreementExpiry)}</p>
          )}
        </div>
      ),
      enableSorting: true,
    },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.status,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "paymentStatus",
      header: "Payment",
      accessorFn: (row) => row.latestPaymentStatus ?? "PENDING",
      cell: ({ row }) => {
        const s = row.original.latestPaymentStatus;
        return s ? <StatusBadge status={s} /> : <span className="text-xs text-[#9CA3AF]">—</span>;
      },
    },
    {
      id: "balance",
      header: "Outstanding",
      accessorFn: (row) => row.outstandingBalance,
      cell: ({ row }) => (
        <span className={cn("text-sm font-medium", row.original.outstandingBalance > 0 ? "text-[#EF4444]" : "text-emerald-600")}>
          {row.original.outstandingBalance > 0 ? formatCurrency(row.original.outstandingBalance) : "Nil"}
        </span>
      ),
      enableSorting: true,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-gray-800 transition-colors" aria-label="Actions">
              <MoreHorizontal className="h-4 w-4 text-[#6B7280]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/tenants/${row.original.id}`}>
                <Eye className="h-4 w-4" /> View Profile
              </Link>
            </DropdownMenuItem>
            {canEdit && (
              <DropdownMenuItem asChild>
                <Link href={`/tenants/${row.original.id}/edit`}>
                  <Edit className="h-4 w-4" /> Edit
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      enableSorting: false,
    },
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: { sorting, globalFilter, columnVisibility },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    initialState: { pagination: { pageSize: 15 } },
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Tenants</h1>
          <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">
            {filteredData.length} {filteredData.length === 1 ? "tenant" : "tenants"}
            {tenants.length !== filteredData.length && ` of ${tenants.length}`}
          </p>
        </div>
        {canEdit && (
          <Button asChild>
            <Link href="/tenants/new">
              <Plus className="h-4 w-4" /> Add Tenant
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            placeholder="Search tenants..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9"
            aria-label="Search tenants"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="NOTICE_PERIOD">Notice Period</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Select value={propertyFilter} onValueChange={setPropertyFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Property" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Properties</SelectItem>
            {properties.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Column visibility */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table.getAllColumns().filter((c) => c.id !== "actions" && c.id !== "tenant").map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value: boolean) => column.toggleVisibility(!!value)}
              >
                {column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-[#E5E7EB] dark:border-gray-800 bg-[#F9FAFB] dark:bg-gray-950">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={cn("flex items-center gap-1", header.column.getCanSort() && "cursor-pointer select-none hover:text-[#111827] dark:hover:text-white")}
                          onClick={header.column.getToggleSortingHandler()}
                          role={header.column.getCanSort() ? "button" : undefined}
                          aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            header.column.getIsSorted() === "asc" ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : header.column.getIsSorted() === "desc" ? (
                              <ChevronDown className="h-3 w-3" />
                            ) : (
                              <ChevronsUpDown className="h-3 w-3 opacity-40" />
                            )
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
                      <Users className="h-10 w-10 text-[#E5E7EB] dark:text-gray-700" />
                      <p className="text-sm font-medium text-[#6B7280]">No tenants found</p>
                      <p className="text-xs text-[#9CA3AF]">{globalFilter ? "Try adjusting your search" : "Add your first tenant to get started"}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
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
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} · {filteredData.length} tenants
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
