export default function Loading() {
  return (
    <div className="min-h-screen heritage-hero-bg flex flex-col items-center justify-center gap-4 px-4">
      <div className="w-12 h-12 rounded-2xl bg-[#8B1E2B] flex items-center justify-center shadow-md">
        <span className="w-6 h-6 rounded-full border-[2.5px] border-[#F5E4C3] border-t-transparent animate-spin" />
      </div>
      <div className="text-center">
        <p className="font-editorial text-xl font-bold text-[#1E1412]">
          Mahindra Matrimony
        </p>
        <p className="text-xs text-[#6E5956] mt-0.5">
          Loading verified community records...
        </p>
      </div>
    </div>
  );
}
