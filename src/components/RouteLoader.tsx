'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Stop loading whenever the route or query params change
  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  // Start loading on any internal link click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        anchor.target === '_blank'
      ) {
        return;
      }

      // Ignore if clicking the exact same path
      const currentFull = window.location.pathname + window.location.search;
      if (href !== currentFull) {
        setLoading(true);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] pointer-events-none">
      {/* Slim Top Progress Bar */}
      <div className="h-[3px] w-full bg-[#E5D8C0]/60 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#8B1E2B] via-[#C9A25B] to-[#8B1E2B] animate-[routeProgress_1.2s_ease-in-out_infinite]" />
      </div>

      {/* Subtle Corner Pill Indicator */}
      <div className="fixed bottom-5 right-5 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#241315]/95 text-[#F5E4C3] text-xs font-semibold shadow-lg backdrop-blur-xs">
        <span className="w-3.5 h-3.5 rounded-full border-2 border-[#E5C27A] border-t-transparent animate-spin" />
        Loading page...
      </div>

      <style jsx global>{`
        @keyframes routeProgress {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
