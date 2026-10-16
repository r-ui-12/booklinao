import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import PasswordForm from "./PasswordForm";
import { getPatronSession } from "@/lib/patronSession";

export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  if (!(await getPatronSession())) redirect("/signin");

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto mt-16 max-w-sm px-6 pb-16">
        <PasswordForm />
      </main>
    </div>
  );
}