import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden bg-[#F9FAFB] dark:bg-gray-950">
      <Sidebar user={session.user} />
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Navbar user={session.user} />
        <main
          className="flex-1 overflow-y-auto p-6"
          id="main-content"
          aria-label="Main content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
