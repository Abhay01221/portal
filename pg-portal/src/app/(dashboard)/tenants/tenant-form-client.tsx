"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  alternatePhone: z.string().optional().or(z.literal("")),
  propertyId: z.string().min(1, "Select a property"),
  roomId: z.string().min(1, "Select a room"),
  monthlyRent: z.number().min(1, "Rent is required"),
  securityDeposit: z.number().min(0),
  depositPaid: z.number().min(0),
  dueDay: z.number().min(1).max(28),
  moveInDate: z.string().min(1, "Move-in date is required"),
  agreementExpiry: z.string().optional().or(z.literal("")),
  occupation: z.string().optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  emergencyContact: z.string().optional().or(z.literal("")),
  emergencyPhone: z.string().optional().or(z.literal("")),
  idProofType: z.string().optional().or(z.literal("")),
  idProofNumber: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

interface Room { id: string; roomNumber: string; floor: number; monthlyRent: number; status: string }
interface Property { id: string; name: string; rooms: Room[] }

interface TenantFormClientProps {
  mode: "create" | "edit";
  tenantId?: string;
  properties: Property[];
  defaultValues?: Partial<FormData>;
}

export function TenantFormClient({ mode, tenantId, properties, defaultValues }: TenantFormClientProps) {
  const router = useRouter();
  const [selectedPropertyId, setSelectedPropertyId] = useState(defaultValues?.propertyId ?? "");

  const availableRooms = properties.find((p) => p.id === selectedPropertyId)?.rooms ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      dueDay: 1,
      securityDeposit: 0,
      depositPaid: 0,
      ...defaultValues,
    },
  });

  const selectedRoomId = watch("roomId");
  const selectedRoom = availableRooms.find((r) => r.id === selectedRoomId);

  const onSubmit = async (data: FormData) => {
    try {
      const url = mode === "create" ? "/api/tenants" : `/api/tenants/${tenantId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        toast({ title: "Error", description: err.message ?? "Something went wrong" });
        return;
      }

      toast({ title: mode === "create" ? "Tenant added!" : "Tenant updated!" });
      router.push("/tenants");
      router.refresh();
    } catch {
      toast({ title: "Error", description: "Network error. Please try again." });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Basic Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="name">Full Name *</Label>
              <Input id="name" placeholder="Arjun Mehta" {...register("name")} aria-invalid={!!errors.name} />
              {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" type="tel" placeholder="9876543210" {...register("phone")} aria-invalid={!!errors.phone} />
              {errors.phone && <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="arjun@email.com" {...register("email")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="occupation">Occupation</Label>
              <Input id="occupation" placeholder="Software Engineer" {...register("occupation")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company">Company</Label>
              <Input id="company" placeholder="Infosys" {...register("company")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignment */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Room Assignment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Property *</Label>
              <Select
                value={selectedPropertyId}
                onValueChange={(v) => {
                  setSelectedPropertyId(v);
                  setValue("propertyId", v);
                  setValue("roomId", "");
                }}
              >
                <SelectTrigger aria-invalid={!!errors.propertyId}>
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.propertyId && <p className="text-xs text-[#EF4444]">{errors.propertyId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Room *</Label>
              <Select value={selectedRoomId} onValueChange={(v) => {
                setValue("roomId", v);
                const room = availableRooms.find((r) => r.id === v);
                if (room) setValue("monthlyRent", room.monthlyRent);
              }}>
                <SelectTrigger disabled={!selectedPropertyId} aria-invalid={!!errors.roomId}>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms.map((r) => (
                    <SelectItem key={r.id} value={r.id}>Room {r.roomNumber} (Floor {r.floor})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.roomId && <p className="text-xs text-[#EF4444]">{errors.roomId.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Financial */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Financial Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="monthlyRent">Monthly Rent (₹) *</Label>
              <Input id="monthlyRent" type="number" min={0} {...register("monthlyRent", { valueAsNumber: true })} aria-invalid={!!errors.monthlyRent} />
              {errors.monthlyRent && <p className="text-xs text-[#EF4444]">{errors.monthlyRent.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dueDay">Rent Due Day *</Label>
              <Input id="dueDay" type="number" min={1} max={28} placeholder="1" {...register("dueDay", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="securityDeposit">Security Deposit (₹)</Label>
              <Input id="securityDeposit" type="number" min={0} {...register("securityDeposit", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="depositPaid">Deposit Paid (₹)</Label>
              <Input id="depositPaid" type="number" min={0} {...register("depositPaid", { valueAsNumber: true })} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lease */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Lease Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="moveInDate">Move-in Date *</Label>
              <Input id="moveInDate" type="date" {...register("moveInDate")} aria-invalid={!!errors.moveInDate} />
              {errors.moveInDate && <p className="text-xs text-[#EF4444]">{errors.moveInDate.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="agreementExpiry">Agreement Expiry</Label>
              <Input id="agreementExpiry" type="date" {...register("agreementExpiry")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency contact */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Emergency Contact</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="emergencyContact">Contact Name</Label>
              <Input id="emergencyContact" placeholder="Parent / Spouse" {...register("emergencyContact")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emergencyPhone">Contact Phone</Label>
              <Input id="emergencyPhone" type="tel" placeholder="9999900000" {...register("emergencyPhone")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "create" ? "Add Tenant" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
