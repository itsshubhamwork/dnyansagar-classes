export function LoadingScreen({ label = "Loading" }: { label?: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4 text-white">
      <div className="text-center">
        <div className="mx-auto size-12 animate-spin rounded-full border-4 border-white/20 border-t-orange-400" />
        <p className="mt-5 text-sm font-black uppercase tracking-[0.2em] text-orange-200">
          {label}
        </p>
      </div>
    </main>
  );
}
