import { auth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const session = await auth();
  const user = session!.user;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Profile</h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Your account information.</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="text-xl">{getInitials(user.name ?? "?")}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-semibold text-[#111827] dark:text-white">{user.name}</h2>
              <p className="text-sm text-[#6B7280]">{user.email}</p>
              <Badge className="mt-1.5 capitalize">{user.role?.toLowerCase()}</Badge>
            </div>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-4 bg-[#F9FAFB] dark:bg-gray-800 rounded-xl p-3">
            Profile editing will be available in a future phase. Password changes can be done by the Owner through the backend for now.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
