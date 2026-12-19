const STATE =
  "flex items-center justify-center gap-3 min-h-32 rounded-[0.875rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600";

const TITLE = "m-0 text-base font-bold text-blue-950";

const DESCRIPTION = "mt-[0.4rem] text-[0.9rem] text-slate-500";

const SPINNER =
  "h-[1.15rem] w-[1.15rem] shrink-0 animate-spin rounded-full border-2 border-sky-200 border-t-teal-700";

export function LoadingState({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className={STATE} role="status" aria-live="polite">
      <span className={SPINNER} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className={`${STATE} flex-col`} role="status">
      <h2 className={TITLE}>{title}</h2>
      <p className={DESCRIPTION}>{description}</p>
    </div>
  );
}

export function ErrorState({
  message,
  saatCobaLagi,
}: {
  message: string;
  saatCobaLagi: () => void;
}) {
  return (
    <div
      className="flex flex-col items-start justify-between gap-4 rounded-[0.875rem] border border-rose-200 bg-rose-50 px-[1.15rem] py-4 text-rose-900 sm:flex-row sm:items-center"
      role="alert"
    >
      <div>
        <h2 className={TITLE}>Data belum bisa ditampilkan</h2>
        <p className={DESCRIPTION}>{message}</p>
      </div>
      <button
        className="shrink-0 rounded-[0.625rem] border border-rose-700 bg-white px-[0.8rem] py-[0.55rem] font-bold text-rose-800"
        type="button"
        onClick={saatCobaLagi}
      >
        Coba lagi
      </button>
    </div>
  );
}
