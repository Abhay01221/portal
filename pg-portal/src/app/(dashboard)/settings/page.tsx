import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const session = await auth();
  if (session!.user.role !== "OWNER") redirect("/dashboard");

  const globalSettings = await prisma.setting.findFirst({ where: { propertyId: null } });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Settings</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Configure late fees, billing rules, and notifications.</p>
      </div>
      <SettingsClient
        settings={{
          lateFeeGracePeriodDays: globalSettings?.lateFeeGracePeriodDays ?? 3,
          lateFeeFlat: globalSettings?.lateFeeFlat ?? 0,
          lateFeeRecurringAmount: globalSettings?.lateFeeRecurringAmount ?? 0,
          lateFeeRecurringUnit: (globalSettings?.lateFeeRecurringUnit ?? "DAILY") as "DAILY" | "WEEKLY",
          gstEnabled: globalSettings?.gstEnabled ?? false,
          gstRate: globalSettings?.gstRate ?? 18,
          reminderDaysBefore: globalSettings?.reminderDaysBefore ?? "7,3,1",
          reminderDaysAfter: globalSettings?.reminderDaysAfter ?? "1,3,7,15,30",
        }}
      />
    </div>
  );
}
