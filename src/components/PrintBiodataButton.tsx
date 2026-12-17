'use client';

import { Printer } from 'lucide-react';

export default function PrintBiodataButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#DFD3BE] hover:border-[#8B1E2B] text-xs font-semibold text-[#2B181A] hover:text-[#8B1E2B] shadow-2xs transition"
    >
      <Printer className="w-3.5 h-3.5 text-[#9A6B26]" />
      Print / Save PDF
    </button>
  );
}