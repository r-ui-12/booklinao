import ImportTool from "./ImportTool";

export default function ImportPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Import from accession book</h1>
      <p className="mb-6 text-xs text-gray-500">
        Photograph a page, let the reader extract the text, correct it, then import. Duplicates are skipped.
        Handwriting is read less accurately than print, so always check the rows.
      </p>
      <ImportTool />
    </main>
  );
}