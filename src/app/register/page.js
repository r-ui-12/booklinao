import PublicNav from "@/components/PublicNav";
import LibraryGuide from "@/components/LibraryGuide";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto grid max-w-5xl items-start gap-8 px-6 py-12 md:grid-cols-[1fr_380px]">
        <RegisterForm />
        <LibraryGuide />
      </main>
    </div>
  );
}