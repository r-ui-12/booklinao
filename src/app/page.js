import Link from "next/link";
import StarField from "@/components/StarField";
import { LIBRARY } from "@/lib/library";
import { redirect } from "next/navigation";
import { getPatronSession } from "@/lib/patronSession";

const QUOTE = "Education is the most powerful weapon which you can use to change the world.";
const AUTHOR = "Nelson Mandela";

export const metadata = { title: "Welcome — BookLinao" };

export default async function Greeting() {
  const session = await getPatronSession();
  if (session) redirect("/home");

  return (
    <main className="bl-greet">
      <div className="bl-neb bl-neb-1" />
      <div className="bl-neb bl-neb-2" />
      <div className="bl-neb bl-neb-3" />
      <StarField count={140} />
      <div className="bl-greet-vignette" />

      <div className="bl-greet-inner">
        <div className="bl-greet-brand">
          <span className="bl-logo-mark">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </span>
          <span>Book<b>Linao</b></span>
        </div>

        <p className="bl-greet-tag">
          {LIBRARY.name}
          <span>ᜊᜓᜃ᜔ᜎᜒᜈᜏ᜔</span>
        </p>

        <h1 className="bl-greet-quote">“{QUOTE}”</h1>
        <p className="bl-greet-author">{AUTHOR}</p>

        <p className="bl-greet-intro">
          Welcome to <strong>BookLinao</strong>, the digital home of the {LIBRARY.name}. Search the shelves by meaning,
          reserve a book with one click, and know when it is ready for you.
        </p>

        <p className="bl-greet-ask">How would you like to enter?</p>
        <div className="bl-greet-choices">
          <Link href="/signin" className="bl-greet-card">
            <strong>I&apos;m a patron</strong>
            <span>Sign in with your library card to reserve books and see your loans.</span>
          </Link>
          <Link href="/login" className="bl-greet-card">
            <strong>I&apos;m library staff</strong>
            <span>Open the staff console for circulation, catalog, and reports.</span>
          </Link>
        </div>

        <div className="bl-greet-links">
          <Link href="/catalog" className="bl-greet-browse">or just browse the catalog →</Link>
          <Link href="/guide" className="bl-greet-browse">New to the site? Take the tour →</Link>
        </div>
      </div>
    </main>
  );
}
