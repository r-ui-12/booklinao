import { todayManila } from "./dates";

export async function nextCardNumber(supabase) {
  const prefix = `BML-${todayManila().slice(0, 4)}-`;
  const { data } = await supabase
    .from("patrons")
    .select("digital_card_number")
    .like("digital_card_number", `${prefix}%`)
    .order("digital_card_number", { ascending: false })
    .limit(1);
  const last = data?.[0]?.digital_card_number;
  const n = last ? parseInt(last.slice(prefix.length), 10) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}