"use client";

import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center">
      <p className="text-[10px] uppercase tracking-widest text-neutral-700 mb-4 font-medium">
        Error
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
        Something went wrong
      </h1>
      <p className="text-neutral-500 mb-8">
        The font library could not be loaded. Try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-neutral-200"
      >
        Try again
      </button>
    </div>
  );
}
