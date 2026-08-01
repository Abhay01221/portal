import { redirect } from "next/navigation";

// Start unauthenticated visitors at the login screen.
export default function RootPage() {
  redirect("/login");
}
