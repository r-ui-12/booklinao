import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import ResetForm from "./ResetForm";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }) {
  const { token = "" } = await searchParams;

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto mt-16 max-w-sm px-6 pb-16">
        {token ? (
          <ResetForm token={token} />
        ) : (
          <p className="text-sm text-black">
            This link is incomplete. <Link href="/forgot-password" className="underline">Request a new one</Link>.
          </p>
        )}
      </main>
    </div>
  );
}