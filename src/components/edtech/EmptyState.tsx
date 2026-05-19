export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.045] p-8 text-center shadow-xl shadow-black/20 backdrop-blur-2xl">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.08] text-2xl font-black text-cyan-200">
        DS
      </div>
      <h3 className="mt-5 text-2xl font-bold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm font-medium leading-6 text-zinc-400">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
