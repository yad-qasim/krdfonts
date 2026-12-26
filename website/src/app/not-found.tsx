import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center">
      <p className="text-[10px] uppercase tracking-widest text-neutral-700 mb-4 font-medium">
        404
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
        Font or page not found
      </h1>
      <p className="text-neutral-500 mb-8">
        The requested page does not exist or the font may have been renamed.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-neutral-200"
      >
        Browse all fonts
      </Link>
    </div>
  );
}
