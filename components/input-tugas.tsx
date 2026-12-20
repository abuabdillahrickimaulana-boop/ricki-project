export default function InputTugas({
  value,
  onChange,
}: {
  value: string;
  onChange: (nilaiBaru: string) => void;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Tugas baru..."
      className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading- placeholder:text-slate-400"
    />
  );
}
