import { LIBRARY } from "@/lib/library";

const STEPS = [
  {
    title: "Visit the library",
    text: "Go to the front desk during opening hours and bring a valid ID, such as a PhilSys ID, driver's license, school ID, or barangay ID.",
  },
  {
    title: "Staff register you",
    text: "The librarian checks your ID and creates your account. You'll receive your library card number and a temporary password.",
  },
  {
    title: "Sign in here",
    text: "Come back to this page, enter your card number and temporary password, then choose your own password.",
  },
  {
    title: "Reserve and pick up",
    text: "Reserve books online with one click. When a book is ready, pick it up at the desk and the librarian checks it out to you.",
  },
];

export default function LibraryGuide() {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm">
      <h2 className="mb-1 text-xl font-bold text-black">New to the library?</h2>
      <p className="mb-5 text-sm text-gray-500">
        Library cards are issued in person. This keeps borrowing records accurate and prevents fake accounts.
      </p>

      <ol className="mb-6 space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-black">{s.title}</p>
              <p className="text-sm text-gray-600">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="overflow-hidden rounded-2xl border border-gray-200">
        {LIBRARY.embedUrl ? (
          <iframe
            src={LIBRARY.embedUrl}
            title="Library location"
            className="h-52 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="flex h-36 items-center justify-center bg-gradient-to-br from-cyan-900 to-black text-4xl">
            📍
          </div>
        )}

        <div className="space-y-2 bg-gray-50 p-4 text-sm text-black">
          <p className="font-semibold">{LIBRARY.name}</p>
          <p className="text-gray-600">{LIBRARY.address}</p>
          <ul className="text-gray-600">
            {LIBRARY.hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{h.day}</span>
                <span className="font-medium text-black">{h.time}</span>
              </li>
            ))}
          </ul>
          <p className="text-gray-600">📞 {LIBRARY.phone}</p>
          <p className="text-gray-600">✉️ {LIBRARY.email}</p>
          <a
            href={LIBRARY.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white"
          >
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}