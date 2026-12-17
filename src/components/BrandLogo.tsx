import Link from 'next/link';

export default function BrandLogo({
  href = '/',
  light = false,
}: {
  href?: string;
  light?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-3 group shrink-0">
      {/* Custom SVG Heritage Crest */}
      <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8B1E2B] via-[#6D1420] to-[#4A0C14] p-0.5 shadow-md shadow-[#8B1E2B]/20 group-hover:scale-105 transition-transform">
        <div className="w-full h-full rounded-[14px] border border-[#E5C27A]/50 flex items-center justify-center">
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-7 h-7"
          >
            {/* Outer Sacred Diamond Frame */}
            <rect
              x="20"
              y="3.5"
              width="23.3"
              height="23.3"
              rx="3"
              transform="rotate(45 20 3.5)"
              stroke="#F3D496"
              strokeWidth="1.4"
            />
            {/* Inner Gold Ring */}
            <circle
              cx="20"
              cy="20"
              r="9.5"
              stroke="#E5C27A"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            {/* Interlocking Rings / Sacred Bond */}
            <circle
              cx="17.5"
              cy="20"
              r="4.2"
              stroke="#FFF6E2"
              strokeWidth="1.6"
            />
            <circle
              cx="22.5"
              cy="20"
              r="4.2"
              stroke="#F3D496"
              strokeWidth="1.6"
            />
          </svg>
        </div>
      </div>

      {/* Brand Wordmark */}
      <div className="text-left">
        <span
          className={`font-editorial text-2xl font-bold tracking-tight block leading-none ${
            light ? 'text-[#FFFDF9]' : 'text-[#241315]'
          }`}
        >
          Mahindra <span className="text-[#8B1E2B]">Matrimony</span>
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.22em] font-semibold mt-1 block ${
            light ? 'text-[#E5C27A]' : 'text-[#9A6B26]'
          }`}
        >
          Heritage • Trust • Family
        </span>
      </div>
    </Link>
  );
}