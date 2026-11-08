import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import CopyCard from "./CopyCard";
import { getPatronSession } from "@/lib/patronSession";
import { supabaseServer } from "@/lib/supabaseServer";
import { LIBRARY } from "@/lib/library";

export const dynamic = "force-dynamic";

export default async function CardPage() {
  const session = await getPatronSession();
  if (!session) redirect("/signin");

  const { data: p } = await supabaseServer()
    .from("patrons")
    .select("full_name, digital_card_number, registered_date, id_verified_in_person")
    .eq("patron_id", session.patronId)
    .maybeSingle();
  if (!p) redirect("/signin");

  const verified = p.id_verified_in_person !== false;
  const since = new Date(p.registered_date).toLocaleDateString("en-PH", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

  return (
    <div className="bl-page">
      <PublicNav />
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>My library card</h1>

        <div className="bl-idcard">
          <div className="bl-idcard-top">
            <span className="bl-idcard-brand">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              Book<b>Linao</b>
            </span>
            <span className="bl-idcard-chip" />
          </div>
          <p className="bl-idcard-number">{p.digital_card_number}</p>
          <div className="bl-idcard-bottom">
            <div>
              <p className="bl-idcard-label">Cardholder</p>
              <p className="bl-idcard-value">{p.full_name}</p>
              <p className="bl-idcard-label" style={{ marginTop: 10 }}>Member since</p>
              <p className="bl-idcard-value">{since}</p>
            </div>
            <span className="bl-idcard-status">{verified ? "✓ ID verified" : "ID check pending"}</span>
          </div>
        </div>

        <CopyCard value={p.digital_card_number} />

        <p style={{ fontSize: 13.5, color: "var(--muted)", textAlign: "center", maxWidth: 420, margin: 0, lineHeight: 1.6 }}>
          {verified
            ? `Show this card at the ${LIBRARY.name} front desk when you pick up or return books.`
            : "Bring your original valid ID to your first pickup. Once the librarian checks it, you can borrow normally."}
        </p>
      </main>
    </div>
  );
}