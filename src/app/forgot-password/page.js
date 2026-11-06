import PublicNav from "@/components/PublicNav";
import ForgotForm from "./ForgotForm";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto mt-16 max-w-sm px-6 pb-16">
        <ForgotForm />
      </main>
    </div>
  );
}