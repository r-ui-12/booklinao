import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import CopyCard from "./CopyCard";
import { getPatronSession } from "@/lib/patronSession";
import { supabaseServer } from "@/lib/supabaseServer";
import { LIBRARY } from "@/lib/library";
import { POLICY } from "@/lib/policy";
import QRCode from "qrcode";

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
  const base = process.env.SITE_URL || "https://booklinao.vercel.app";
  const qrSvg = await QRCode.toString(
    `${base}/admin/circulation?card=${encodeURIComponent(p.digital_card_number)}`,
    { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b1f4a", light: "#ffffff" } }
  );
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

        <div style={{ textAlign: "center" }}>
          <div className="bl-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <p style={{ margin: "10px 0 0", fontSize: 13, opacity: 0.75 }}>Show this QR at the desk</p>
        </div>

        <CopyCard value={p.digital_card_number} />

          <div className="bl-notice" style={{ maxWidth: 420, margin: 0 }}>
          <b>How borrowing works</b>
          <ol style={{ margin: "8px 0 0", paddingLeft: 18, lineHeight: 1.7 }}>
            <li>Show a valid ID at the desk{verified ? "" : " (the librarian verifies it the first time)"}.</li>
            <li>Leave the ID at the desk while you have the book. Loans last {POLICY.LOAN_DAYS} days.</li>
            <li>Need more time? Come back on or before the due date to renew (up to {POLICY.MAX_LOAN_DAYS} days).</li>
            <li>Return the book to get your ID back.</li>
          </ol>
        </div>
      </main>
    </div>
  );
}