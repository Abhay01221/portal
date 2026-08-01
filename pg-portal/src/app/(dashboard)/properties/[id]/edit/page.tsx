import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { PropertyForm } from "../../property-form";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!["OWNER", "MANAGER"].includes(session!.user.role)) redirect("/properties");

  const { id } = await params;
  const property = await prisma.property.findUnique({ where: { id, ownerId: session!.user.id } });
  if (!property) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Edit Property</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Update {property.name}&apos;s details.</p>
      </div>
      <PropertyForm
        mode="edit"
        propertyId={id}
        defaultValues={{
          name: property.name,
          address: property.address,
          city: property.city,
          state: property.state,
          pincode: property.pincode,
          description: property.description ?? "",
        }}
      />
    </div>
  );
}
