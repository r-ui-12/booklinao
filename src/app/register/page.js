import PublicNav from "@/components/PublicNav";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto max-w-xl px-6 py-10">
        <RegisterForm />
      </main>
    </div>
  );
}