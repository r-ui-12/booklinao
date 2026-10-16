import { getPatronSession } from "@/lib/patronSession";
import PublicNavBar from "./PublicNavBar";

export default async function PublicNav() {
  const session = await getPatronSession();
  return <PublicNavBar patronName={session?.name ?? null} />;
}