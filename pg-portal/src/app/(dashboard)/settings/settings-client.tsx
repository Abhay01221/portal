"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  lateFeeGracePeriodDays: z.number().min(0).max(30),
  lateFeeFlat: z.number().min(0),
  lateFeeRecurringAmount: z.number().min(0),
  lateFeeRecurringUnit: z.enum(["DAILY", "WEEKLY"]),
  gstEnabled: z.boolean(),
  gstRate: z.number().min(0).max(100),
  reminderDaysBefore: z.string(),
  reminderDaysAfter: z.string(),
});

type FormData = z.infer<typeof schema>;

interface SettingsClientProps {
  settings: FormData;
}

export function SettingsClient({ settings }: SettingsClientProps) {
  const { register, handleSubmit, setValue, watch, formState: { isSubmitting, isDirty } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: settings,
  });

  const gstEnabled = watch("gstEnabled");
  const onSubmit = async (data: FormData) => {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast({ title: "Settings saved!" });
    } else {
      toast({ title: "Error", description: "Could not save settings." });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Late Fees */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Late Fee Configuration</CardTitle>
          <CardDescription className="text-xs">
            Formula: flat fee applied once after grace period, then recurring fee.
            {/* NOTE: Discount stacking with late fees is not yet defined — implementing simplest case: late fees apply to rent amount before discounts */}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="lateFeeGracePeriodDays">Grace Period (days after due)</Label>
              <Input id="lateFeeGracePeriodDays" type="number" min={0} max={30} {...register("lateFeeGracePeriodDays", { valueAsNumber: true })} />
              <p className="text-[11px] text-[#9CA3AF]">Flat fee applies after this many days</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lateFeeFlat">Flat Late Fee (₹)</Label>
              <Input id="lateFeeFlat" type="number" min={0} placeholder="200" {...register("lateFeeFlat", { valueAsNumber: true })} />
              <p className="text-[11px] text-[#9CA3AF]">One-time fee applied after grace period</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="lateFeeRecurringAmount">Recurring Fee (₹)</Label>
              <Input id="lateFeeRecurringAmount" type="number" min={0} placeholder="50" {...register("lateFeeRecurringAmount", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Recurring Frequency</Label>
              <Select
                defaultValue={settings.lateFeeRecurringUnit}
                onValueChange={(v) => setValue("lateFeeRecurringUnit", v as "DAILY" | "WEEKLY")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAILY">Daily</SelectItem>
                  <SelectItem value="WEEKLY">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-3">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Example: If grace period = 3 days, flat fee = ₹200, recurring = ₹50/day — a payment 10 days late would incur ₹200 + (7 × ₹50) = ₹550.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GST */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">GST Settings</CardTitle>
          <CardDescription className="text-xs">Phase 2 invoicing will apply GST when enabled.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="gstEnabled">Enable GST on invoices</Label>
            <button
              type="button"
              id="gstEnabled"
              role="switch"
              aria-checked={gstEnabled}
              onClick={() => setValue("gstEnabled", !gstEnabled, { shouldDirty: true })}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-[#EF4444] ${gstEnabled ? "bg-[#EF4444]" : "bg-[#E5E7EB] dark:bg-gray-700"}`}
            >
              <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform ${gstEnabled ? "translate-x-[18px]" : "translate-x-[3px]"}`} />
            </button>
          </div>

          {gstEnabled && (
            <div className="space-y-1.5">
              <Label htmlFor="gstRate">GST Rate (%)</Label>
              <Input id="gstRate" type="number" min={0} max={100} placeholder="18" {...register("gstRate", { valueAsNumber: true })} className="w-32" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reminders — Phase 3 will enable actual sending */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Reminder Schedule</CardTitle>
          <CardDescription className="text-xs">Phase 3 will activate email/WhatsApp reminders on these schedules.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reminderDaysBefore">Days before due (comma-separated)</Label>
            <Input id="reminderDaysBefore" placeholder="7,3,1" {...register("reminderDaysBefore")} />
            <p className="text-[11px] text-[#9CA3AF]">e.g. &quot;7,3,1&quot; sends reminders 7, 3, and 1 day before due date</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reminderDaysAfter">Days after due (comma-separated)</Label>
            <Input id="reminderDaysAfter" placeholder="1,3,7,15,30" {...register("reminderDaysAfter")} />
            <p className="text-[11px] text-[#9CA3AF]">e.g. &quot;1,3,7,15,30&quot; sends overdue reminders at these intervals</p>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isSubmitting || !isDirty} className="w-full">
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Settings
      </Button>
    </form>
  );
}
