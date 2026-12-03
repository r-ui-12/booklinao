import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { isStaffManager } from "@/lib/roles";
import StaffForm from "./StaffForm";
import StaffRowActions from "./StaffRowActions";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  if (!isStaffManager(session.role)) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="mb-2 text-2xl font-bold">Staff accounts</h1>
        <p className="text-sm text-gray-500">Only an Admin can manage staff accounts.</p>
      </main>
    );
  }

  const { data: staff, error } = await supabaseServer()
    .from("staff")
    .select("staff_id, name, username, role, active")
    .order("name");

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Staff accounts</h1>
      <p className="mb-5 text-xs text-gray-500">
        Each staff member should have their own account. Deactivate an account instead of deleting it.
      </p>

      <StaffForm />

      {error && <p className="mb-3 text-sm font-semibold text-red-600">Could not load staff: {error.message}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(staff ?? []).map((m) => (
              <tr key={m.staff_id} className="border-b border-gray-200">
                <td className="py-3 pr-4 font-medium">{m.name}</td>
                <td className="py-3 pr-4 font-mono text-xs">{m.username}</td>
                <td className="py-3 pr-4">{m.role}</td>
                <td className={`py-3 pr-4 ${m.active === false ? "font-semibold text-red-600" : ""}`}>
                  {m.active === false ? "Deactivated" : "Active"}
                </td>
                <td className="py-3 whitespace-nowrap">
                  <StaffRowActions
                    staffId={m.staff_id}
                    active={m.active !== false}
                    isSelf={String(session.staffId) === String(m.staff_id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}