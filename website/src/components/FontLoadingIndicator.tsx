"use client";

import { useEffect, useState } from "react";

export default function FontLoadingIndicator({ fontSlug }: { fontSlug: string }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if font is loaded
    const checkFont = () => {
      const fonts = document.fonts;
      if (fonts.check(`12px "${fontSlug}"`)) {
        setIsLoading(false);
      } else {
        // Listen for font load
        fonts.addEventListener('load', () => {
          if (fonts.check(`12px "${fontSlug}"`)) {
            setIsLoading(false);
          }
        });
      }
    };

    if (document.fonts) {
      checkFont();
    } else {
      // Fallback for older browsers
      setTimeout(() => setIsLoading(false), 1000);
    }
  }, [fontSlug]);

  if (!isLoading) return null;

  return (
    <div className="absolute top-4 right-4 flex items-center gap-2 text-xs text-neutral-600 bg-black/50 px-2 py-1 rounded-full">
      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
      Loading font...
    </div>
  );
}
