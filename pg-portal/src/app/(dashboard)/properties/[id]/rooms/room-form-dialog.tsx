"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  floor: z.number().min(0).max(50),
  capacity: z.number().min(1, "At least 1 bed").max(10),
  monthlyRent: z.number().min(1, "Rent is required"),
  deposit: z.number().min(0),
  status: z.enum(["AVAILABLE", "OCCUPIED", "MAINTENANCE"]),
  amenities: z.string().optional(), // comma-separated
});

type FormData = z.infer<typeof schema>;

interface RoomFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  room?: {
    id: string; roomNumber: string; floor: number; capacity: number;
    monthlyRent: number; deposit: number; status: string; amenities: string[];
  } | null;
  onSuccess: () => void;
}

export function RoomFormDialog({ open, onOpenChange, propertyId, room, onSuccess }: RoomFormDialogProps) {
  const isEdit = !!room;
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: room
      ? { ...room, status: room.status as "AVAILABLE" | "OCCUPIED" | "MAINTENANCE", amenities: room.amenities.join(", ") }
      : { floor: 0, capacity: 1, status: "AVAILABLE", deposit: 0 },
  });

  React.useEffect(() => {
    if (open) {
      reset(
        room
          ? { ...room, status: room.status as "AVAILABLE" | "OCCUPIED" | "MAINTENANCE", amenities: room.amenities.join(", ") }
          : { floor: 0, capacity: 1, status: "AVAILABLE", deposit: 0 }
      );
    }
  }, [open, room, reset]);

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      amenities: data.amenities ? data.amenities.split(",").map(s => s.trim()).filter(Boolean) : [],
    };

    const url = isEdit ? `/api/rooms/${room!.id}` : `/api/properties/${propertyId}/rooms`;
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      toast({ title: "Error", description: "Could not save room. Please try again." });
      return;
    }

    toast({ title: isEdit ? "Room updated!" : "Room added!", variant: "default" });
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Room" : "Add Room"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="roomNumber">Room Number *</Label>
              <Input id="roomNumber" placeholder="101" {...register("roomNumber")} aria-invalid={!!errors.roomNumber} />
              {errors.roomNumber && <p className="text-xs text-[#EF4444]">{errors.roomNumber.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="floor">Floor *</Label>
              <Input id="floor" type="number" min={0} placeholder="1" {...register("floor", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="capacity">Beds / Capacity *</Label>
              <Input id="capacity" type="number" min={1} placeholder="2" {...register("capacity", { valueAsNumber: true })} aria-invalid={!!errors.capacity} />
              {errors.capacity && <p className="text-xs text-[#EF4444]">{errors.capacity.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Status *</Label>
              <Select defaultValue={room?.status ?? "AVAILABLE"} onValueChange={(v) => setValue("status", v as "AVAILABLE" | "OCCUPIED" | "MAINTENANCE")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="OCCUPIED">Occupied</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="monthlyRent">Monthly Rent (₹) *</Label>
              <Input id="monthlyRent" type="number" min={0} placeholder="8500" {...register("monthlyRent", { valueAsNumber: true })} aria-invalid={!!errors.monthlyRent} />
              {errors.monthlyRent && <p className="text-xs text-[#EF4444]">{errors.monthlyRent.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deposit">Security Deposit (₹)</Label>
              <Input id="deposit" type="number" min={0} placeholder="17000" {...register("deposit", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amenities">Amenities (comma-separated)</Label>
            <Input id="amenities" placeholder="AC, WiFi, Attached Bath, Balcony" {...register("amenities")} />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Room"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
