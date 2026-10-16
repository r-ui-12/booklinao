import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import LibraryGuide from "@/components/LibraryGuide";
import SignInForm from "./SignInForm";
import { getPatronSession } from "@/lib/patronSession";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  if (await getPatronSession()) redirect("/account");

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto grid max-w-5xl items-start gap-8 px-6 py-12 md:grid-cols-[380px_1fr]">
        <SignInForm />
        <LibraryGuide />
      </main>
    </div>
  );
}