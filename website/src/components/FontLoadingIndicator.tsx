"use client";

import { useEffect, useState } from "react";

export default function FontLoadingIndicator({ fontSlug }: { fontSlug: string }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setIsLoading(false);
    };
    const timeout = setTimeout(finish, 3000);

    if (document.fonts?.load) {
      document.fonts
        .load(`12px "${fontSlug}"`)
        .then((faces) => {
          if (faces.length > 0) finish();
        })
        .catch(finish);
    } else {
      finish();
    }

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [fontSlug]);

  if (!isLoading) return null;

  return (
    <div className="absolute top-4 right-4 flex items-center gap-2 text-xs text-neutral-600 bg-black/50 px-2 py-1 rounded-full" role="status">
      <div className="w-2 h-2 bg-white rounded-full animate-pulse" aria-hidden="true" />
      Loading font...
    </div>
  );
}
