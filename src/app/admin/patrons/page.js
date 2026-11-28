import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import ResetPasswordButton from "./ResetPasswordButton";
import PatronStatusActions from "./PatronStatusActions";

export const dynamic = "force-dynamic";

export default async function PatronsPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const term = q.replace(/[,()%]/g, " ").trim();

  let query = supabaseServer()
    .from("patrons")
    .select("patron_id, full_name, digital_card_number, contact_number, email, id_type, registered_date, status, password_hash")
    .order("registered_date", { ascending: false })
    .limit(100);

  if (term) {
    query = query.or(
      `full_name.ilike.%${term}%,digital_card_number.ilike.%${term}%,contact_number.ilike.%${term}%,email.ilike.%${term}%`
    );
  }

  const { data: patrons, error } = await query;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Patrons</h1>
        <Link href="/admin/patrons/new" className="rounded bg-black px-4 py-2 text-sm font-semibold text-white">
          + Register a Patron
        </Link>
      </div>

      <form className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, card number, mobile number, or email"
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white"
        />
        <button className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold">Search</button>
      </form>

      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load patrons: {error.message}</p>}

      <p className="mb-2 text-xs text-gray-500">
        {patrons?.length ?? 0} patron{patrons?.length === 1 ? "" : "s"} shown (newest first, up to 100)
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Card #</th>
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Mobile</th>
              <th className="py-2 pr-4">ID type</th>
              <th className="py-2 pr-4">Registered</th>
              <th className="py-2 pr-4">Online account</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {patrons?.length === 0 && (
              <tr><td colSpan="8" className="py-6 text-gray-500">No patrons found.</td></tr>
            )}
            {patrons?.map((p) => (
              <tr key={p.patron_id} className="border-b border-gray-200 align-top">
                <td className="py-3 pr-4 font-mono font-semibold">{p.digital_card_number}</td>
                <td className="py-3 pr-4">{p.full_name}</td>
                <td className="py-3 pr-4">{p.contact_number}</td>
                <td className="py-3 pr-4">{p.id_type}</td>
                <td className="py-3 pr-4">{p.registered_date}</td>
                <td className="py-3 pr-4">
                  {p.password_hash ? (
                    <span className="text-green-700">Active</span>
                  ) : (
                    <span className="font-semibold text-red-600">No password yet</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  {p.status === "Active" ? <span className="text-green-700">Active</span> : <span className="font-semibold text-red-600">{p.status}</span>}
                </td>
                <td className="py-3">
                  <div className="flex flex-col gap-1">
                    <ResetPasswordButton patronId={p.patron_id} name={p.full_name} />
                    <PatronStatusActions patronId={p.patron_id} name={p.full_name} status={p.status} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}