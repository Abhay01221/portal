"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, BedDouble, ChevronLeft, Users, Wrench, Check, MoreHorizontal, Edit } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatCurrency, getInitials, getStatusColor, cn } from "@/lib/utils";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RoomFormDialog } from "./room-form-dialog";
import { useRouter } from "next/navigation";

interface Occupant { id: string; name: string; photo?: string | null; status: string }
interface Room {
  id: string; roomNumber: string; floor: number; capacity: number;
  monthlyRent: number; deposit: number; amenities: string[];
  status: string; occupants: Occupant[]; bedCount: number;
}

interface RoomsClientProps {
  property: { id: string; name: string; city: string };
  rooms: Room[];
  userRole: string;
}

const statusIcons: Record<string, React.ElementType> = {
  AVAILABLE: Check,
  OCCUPIED: Users,
  MAINTENANCE: Wrench,
};

const floorLabel = (floor: number) => floor === 0 ? "Ground" : `Floor ${floor}`;

export function RoomsClient({ property, rooms, userRole }: RoomsClientProps) {
  const router = useRouter();
  const canEdit = ["OWNER", "MANAGER"].includes(userRole);
  const [formOpen, setFormOpen] = useState(false);
  const [editRoom, setEditRoom] = useState<Room | null>(null);

  // Group by floor
  const byFloor = rooms.reduce<Record<number, Room[]>>((acc, room) => {
    acc[room.floor] = [...(acc[room.floor] ?? []), room];
    return acc;
  }, {});

  const floors = Object.keys(byFloor).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <Link href="/properties" className="flex items-center gap-1 text-sm text-[#6B7280] hover:text-[#111827] dark:hover:text-white transition-colors">
          <ChevronLeft className="h-4 w-4" /> Properties
        </Link>
        <span className="text-[#E5E7EB]">/</span>
        <span className="text-sm font-medium text-[#111827] dark:text-white">{property.name}</span>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-white">{property.name}</h1>
          <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">{rooms.length} rooms · {property.city}</p>
        </div>
        {canEdit && (
          <Button onClick={() => { setEditRoom(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Room
          </Button>
        )}
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { label: "Total", value: rooms.length, color: "text-[#111827] dark:text-white" },
          { label: "Occupied", value: rooms.filter(r => r.status === "OCCUPIED").length, color: "text-blue-600" },
          { label: "Available", value: rooms.filter(r => r.status === "AVAILABLE").length, color: "text-emerald-600" },
          { label: "Maintenance", value: rooms.filter(r => r.status === "MAINTENANCE").length, color: "text-orange-500" },
          { label: "Tenants", value: rooms.reduce((s, r) => s + r.occupants.length, 0), color: "text-purple-600" },
          { label: "Revenue", value: `₹${(rooms.filter(r => r.status === "OCCUPIED").reduce((s, r) => s + r.monthlyRent * r.occupants.length, 0) / 1000).toFixed(0)}k`, color: "text-emerald-600" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-white dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 p-3 text-center">
            <p className={cn("text-lg font-bold", item.color)}>{item.value}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {rooms.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E5E7EB] py-16 text-center">
          <BedDouble className="h-10 w-10 text-[#E5E7EB] mb-3" />
          <p className="font-medium text-[#111827] dark:text-white">No rooms yet</p>
          <p className="text-sm text-[#6B7280] mt-1 mb-4">Add rooms to this property.</p>
          {canEdit && <Button size="sm" onClick={() => setFormOpen(true)}><Plus className="h-4 w-4" /> Add Room</Button>}
        </div>
      )}

      {/* Rooms by floor */}
      {floors.map((floor) => (
        <div key={floor}>
          <h2 className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider mb-3">{floorLabel(floor)}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {byFloor[floor].map((room, i) => {
              const StatusIcon = statusIcons[room.status] ?? BedDouble;
              const occupancy = room.capacity > 0 ? Math.round((room.occupants.length / room.capacity) * 100) : 0;
              return (
                <motion.div key={room.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
                  <Card className="hover:shadow-card-hover transition-shadow group">
                    <CardContent className="pt-4 pb-4 space-y-3">
                      {/* Header row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-gray-800">
                            <BedDouble className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#111827] dark:text-white">Room {room.roomNumber}</p>
                            <p className="text-[11px] text-[#9CA3AF]">{room.capacity} bed{room.capacity !== 1 ? "s" : ""}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", getStatusColor(room.status))}>
                            <StatusIcon className="h-3 w-3" aria-hidden="true" />
                            {room.status}
                          </span>
                          {canEdit && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-gray-800 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Room options">
                                  <MoreHorizontal className="h-3.5 w-3.5 text-[#6B7280]" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => { setEditRoom(room); setFormOpen(true); }}>
                                  <Edit className="h-4 w-4" /> Edit Room
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>

                      {/* Rent */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#6B7280]">Rent / bed</span>
                        <span className="text-sm font-semibold text-[#111827] dark:text-white">{formatCurrency(room.monthlyRent)}</span>
                      </div>

                      {/* Occupants */}
                      {room.occupants.length > 0 ? (
                        <div className="space-y-1.5">
                          <p className="text-[11px] text-[#9CA3AF]">Occupants ({room.occupants.length}/{room.capacity})</p>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {room.occupants.map((o) => (
                              <Link key={o.id} href={`/tenants/${o.id}`} title={o.name}>
                                <Avatar className="h-6 w-6 ring-2 ring-white dark:ring-gray-900">
                                  <AvatarFallback className="text-[9px]">{getInitials(o.name)}</AvatarFallback>
                                </Avatar>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#9CA3AF]">No occupants</p>
                      )}

                      {/* Amenities */}
                      {room.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {room.amenities.slice(0, 3).map((a) => (
                            <span key={a} className="rounded-md bg-[#F3F4F6] dark:bg-gray-800 px-1.5 py-0.5 text-[10px] text-[#6B7280]">{a}</span>
                          ))}
                          {room.amenities.length > 3 && (
                            <span className="rounded-md bg-[#F3F4F6] dark:bg-gray-800 px-1.5 py-0.5 text-[10px] text-[#6B7280]">+{room.amenities.length - 3}</span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Room form dialog */}
      <RoomFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        propertyId={property.id}
        room={editRoom}
        onSuccess={() => { router.refresh(); setFormOpen(false); }}
      />
    </div>
  );
}
