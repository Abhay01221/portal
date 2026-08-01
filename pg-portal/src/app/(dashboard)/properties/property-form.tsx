"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  address: z.string().min(5, "Enter a full address"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface PropertyFormProps {
  mode: "create" | "edit";
  propertyId?: string;
  defaultValues?: Partial<FormData>;
}

export function PropertyForm({ mode, propertyId, defaultValues }: PropertyFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues });

  const onSubmit = async (data: FormData) => {
    try {
      const url = mode === "create" ? "/api/properties" : `/api/properties/${propertyId}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        toast({ title: "Error", description: err.message ?? "Something went wrong", variant: "error" });
        return;
      }

      toast({ title: mode === "create" ? "Property added!" : "Property updated!", variant: "default" });
      router.push("/properties");
      router.refresh();
    } catch {
      toast({ title: "Error", description: "Network error. Please try again.", variant: "error" });
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Property Name *</Label>
            <Input id="name" placeholder="e.g. Green Nest PG" {...register("name")} aria-invalid={!!errors.name} />
            {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address">Street Address *</Label>
            <Input id="address" placeholder="e.g. 42, MG Road, Koramangala" {...register("address")} aria-invalid={!!errors.address} />
            {errors.address && <p className="text-xs text-[#EF4444]">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="city">City *</Label>
              <Input id="city" placeholder="Bengaluru" {...register("city")} aria-invalid={!!errors.city} />
              {errors.city && <p className="text-xs text-[#EF4444]">{errors.city.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State *</Label>
              <Input id="state" placeholder="Karnataka" {...register("state")} aria-invalid={!!errors.state} />
              {errors.state && <p className="text-xs text-[#EF4444]">{errors.state.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pincode">Pincode *</Label>
            <Input id="pincode" placeholder="560034" maxLength={6} {...register("pincode")} aria-invalid={!!errors.pincode} />
            {errors.pincode && <p className="text-xs text-[#EF4444]">{errors.pincode.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Brief description of the property..."
              {...register("description")}
              className="flex w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] focus-visible:border-[#EF4444] dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "create" ? "Add Property" : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
