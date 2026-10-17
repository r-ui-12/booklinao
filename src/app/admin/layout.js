   import Link from "next/link";
   import { redirect } from "next/navigation";
   import { getSession } from "@/lib/session";
   import { logout } from "@/app/login/actions";

   export default async function AdminLayout({ children }) {
     const session = await getSession();
     if (!session) redirect("/login");

     return (
       <div>
         <header className="flex items-center justify-between border-b border-gray-200 px-6 py-3 text-sm">
           <nav className="flex flex-wrap items-center gap-x-5 gap-y-1">
             <span className="font-semibold">BookLinao Staff · {session.name}</span>
             <Link href="/admin/books" className="underline">Books</Link>
             <Link href="/admin/patrons" className="underline">Patrons</Link>
             <Link href="/admin/circulation" className="underline">Circulation</Link>
             <Link href="/admin/reservations" className="underline">Reservations</Link>
             <Link href="/admin/sms" className="underline">SMS log</Link>
             <Link href="/admin/analytics" className="underline">Analytics</Link>
             <Link href="/admin/books/import" className="underline">Import</Link>
           </nav>
           <form action={logout}>
             <button className="underline">Sign out</button>
           </form>
         </header>
         {children}
       </div>
     );
   }