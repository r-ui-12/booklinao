import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import SignInForm from "./SignInForm";
import { getPatronSession } from "@/lib/patronSession";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  if (await getPatronSession()) redirect("/account");

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto max-w-md px-6 py-12">
        <SignInForm />
      </main>
    </div>
  );
}