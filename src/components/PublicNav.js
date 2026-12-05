import { getPatronSession } from "@/lib/patronSession";
import PublicNavBar from "./PublicNavBar";
import { patronLogout } from "@/app/account/actions";

export default async function PublicNav() {
  const session = await getPatronSession();
  return <PublicNavBar patronName={session?.name ?? null} logout={patronLogout} />;
}