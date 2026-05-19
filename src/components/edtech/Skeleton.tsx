export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20"
        >
          <div className="h-36 rounded-2xl bg-white/[0.08]" />
          <div className="mt-5 h-4 w-2/3 rounded bg-white/[0.08]" />
          <div className="mt-3 h-8 w-4/5 rounded bg-white/[0.08]" />
          <div className="mt-5 h-12 rounded-2xl bg-white/[0.06]" />
        </div>
      ))}
    </div>
  );
}
