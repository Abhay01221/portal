"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Building2, MapPin, Users, Home, TrendingUp, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Property {
  id: string; name: string; address: string; city: string; state: string;
  pincode: string; description?: string | null; image?: string | null;
  totalRooms: number; occupiedRooms: number; vacantRooms: number;
  occupancyPct: number; activeTenants: number; monthlyRevenue: number;
  pendingRent: number; createdAt: string;
}

interface PropertiesClientProps {
  properties: Property[];
  userRole: string;
}

function OccupancyBar({ pct }: { pct: number }) {
  return (
    <div className="w-full h-1.5 bg-[#F3F4F6] dark:bg-gray-800 rounded-full overflow-hidden" aria-label={`${pct}% occupancy`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={cn("h-full rounded-full", pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-[#EF4444]")}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      />
    </div>
  );
}

export function PropertiesClient({ properties, userRole }: PropertiesClientProps) {
  const canEdit = userRole === "OWNER" || userRole === "MANAGER";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Properties</h1>
          <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">
            {properties.length} {properties.length === 1 ? "property" : "properties"} · {properties.reduce((s, p) => s + p.activeTenants, 0)} active tenants
          </p>
        </div>
        {canEdit && (
          <Button asChild>
            <Link href="/properties/new">
              <Plus className="h-4 w-4" />
              Add Property
            </Link>
          </Button>
        )}
      </div>

      {/* Empty state */}
      {properties.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] dark:border-gray-800 dark:bg-gray-900/50 py-16 text-center">
          <Building2 className="h-12 w-12 text-[#E5E7EB] dark:text-gray-700 mb-4" />
          <h3 className="text-base font-semibold text-[#111827] dark:text-white mb-1">No properties yet</h3>
          <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-4">Add your first PG property to get started.</p>
          {canEdit && (
            <Button asChild size="sm">
              <Link href="/properties/new">
                <Plus className="h-4 w-4" />
                Add Property
              </Link>
            </Button>
          )}
        </div>
      )}

      {/* Property cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {properties.map((property, i) => (
          <motion.div
            key={property.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="hover:shadow-card-hover transition-shadow group">
              {/* Property image placeholder */}
              <div className="relative h-36 rounded-t-2xl bg-gradient-to-br from-[#EF4444]/10 to-[#EF4444]/5 dark:from-[#EF4444]/20 dark:to-[#EF4444]/10 flex items-center justify-center overflow-hidden">
                {property.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="h-12 w-12 text-[#EF4444]/30" />
                )}
                {/* Actions */}
                {canEdit && (
                  <div className="absolute top-3 right-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 backdrop-blur-sm hover:bg-white transition-colors shadow-sm opacity-0 group-hover:opacity-100" aria-label="Property options">
                          <MoreHorizontal className="h-4 w-4 text-[#6B7280]" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/properties/${property.id}/edit`}>
                            <Edit className="h-4 w-4" /> Edit Property
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/properties/${property.id}/rooms`}>
                            <Home className="h-4 w-4" /> Manage Rooms
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>

              <CardContent className="pt-4 pb-4 space-y-3">
                {/* Name + address */}
                <div>
                  <Link href={`/properties/${property.id}/rooms`} className="font-semibold text-[#111827] dark:text-white hover:text-[#EF4444] transition-colors">
                    {property.name}
                  </Link>
                  <div className="flex items-center gap-1 mt-0.5 text-xs text-[#6B7280]">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{property.address}, {property.city}</span>
                  </div>
                </div>

                {/* Occupancy bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#6B7280]">Occupancy</span>
                    <span className="font-medium text-[#111827] dark:text-white">{property.occupancyPct}%</span>
                  </div>
                  <OccupancyBar pct={property.occupancyPct} />
                  <div className="flex justify-between text-[11px] text-[#9CA3AF]">
                    <span>{property.occupiedRooms} occupied</span>
                    <span>{property.vacantRooms} vacant</span>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="flex flex-col items-center rounded-xl bg-[#F9FAFB] dark:bg-gray-800 py-2">
                    <span className="text-[11px] text-[#9CA3AF]">Rooms</span>
                    <span className="text-sm font-semibold text-[#111827] dark:text-white">{property.totalRooms}</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl bg-[#F9FAFB] dark:bg-gray-800 py-2">
                    <span className="text-[11px] text-[#9CA3AF]">Tenants</span>
                    <span className="text-sm font-semibold text-[#111827] dark:text-white">{property.activeTenants}</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl bg-[#F9FAFB] dark:bg-gray-800 py-2">
                    <span className="text-[11px] text-[#9CA3AF]">Pending</span>
                    <span className="text-sm font-semibold text-[#EF4444]">{property.pendingRent > 0 ? `₹${(property.pendingRent / 1000).toFixed(0)}k` : "—"}</span>
                  </div>
                </div>

                {/* Monthly revenue */}
                <div className="flex items-center justify-between pt-1 border-t border-[#E5E7EB] dark:border-gray-800">
                  <span className="text-xs text-[#6B7280]">Monthly Revenue</span>
                  <span className="text-sm font-semibold text-[#111827] dark:text-white">{formatCurrency(property.monthlyRevenue)}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
