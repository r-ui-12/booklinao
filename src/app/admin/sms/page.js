   import { supabaseServer } from "@/lib/supabaseServer";
   import { parseStamp } from "@/lib/reservations";

   export const dynamic = "force-dynamic";

   const LABELS = {
     DueSoon: "Due soon",
     Overdue: "Overdue",
     ReservationReady: "Reservation ready",
   };

   const fmt = (stamp) =>
     parseStamp(stamp).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

   export default async function SmsLogPage() {
     const supabase = supabaseServer();

     const { data: rows, error } = await supabase
       .from("sms_log")
       .select("log_id, patron_id, type, sent_date, status, message, recipient")
       .order("sent_date", { ascending: false })
       .limit(100);

     const patronIds = [...new Set((rows ?? []).map((r) => r.patron_id).filter(Boolean))];
     const { data: patrons } = patronIds.length
       ? await supabase.from("patrons").select("patron_id, full_name").in("patron_id", patronIds)
       : { data: [] };
     const names = Object.fromEntries((patrons ?? []).map((p) => [p.patron_id, p.full_name]));

     return (
       <main className="mx-auto max-w-5xl p-6">
         <h1 className="mb-1 text-2xl font-bold">SMS reminders</h1>
         <p className="mb-6 text-xs text-gray-500">
           The most recent 100 reminders. &quot;Simulated&quot; means the message was prepared and logged but not sent to a phone.
         </p>

         {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load the log: {error.message}</p>}

         <div className="overflow-x-auto">
           <table className="w-full text-left text-sm">
             <thead>
               <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
                 <th className="py-2 pr-4">When</th>
                 <th className="py-2 pr-4">Patron</th>
                 <th className="py-2 pr-4">Type</th>
                 <th className="py-2 pr-4">Message</th>
                 <th className="py-2">Status</th>
               </tr>
             </thead>
             <tbody>
               {rows?.length === 0 && (
                 <tr><td colSpan="5" className="py-6 text-gray-500">No reminders yet.</td></tr>
               )}
               {rows?.map((r) => (
                 <tr key={r.log_id} className="border-b border-gray-200 align-top">
                   <td className="py-3 pr-4 whitespace-nowrap">{r.sent_date ? fmt(r.sent_date) : "—"}</td>
                   <td className="py-3 pr-4">
                     {names[r.patron_id] ?? "Unknown"}
                     {r.recipient && <span className="block text-xs text-gray-500">{r.recipient}</span>}
                   </td>
                   <td className="py-3 pr-4 whitespace-nowrap">{LABELS[r.type] ?? r.type}</td>
                   <td className="py-3 pr-4 text-gray-700">{r.message ?? "—"}</td>
                   <td className="py-3">{r.status}</td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>
       </main>
     );
   }