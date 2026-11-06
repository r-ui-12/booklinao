import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { logout } from "@/app/login/actions";
import AdminShell from "@/components/AdminShell";

export default async function AdminLayout({ children }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <AdminShell name={session.name} logout={logout}>{children}</AdminShell>;
}