import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PropertyForm } from "../property-form";

export default async function NewPropertyPage() {
  const session = await auth();
  if (!["OWNER", "MANAGER"].includes(session!.user.role)) redirect("/properties");
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Add Property</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Add a new PG property to your portfolio.</p>
      </div>
      <PropertyForm mode="create" />
    </div>
  );
}
