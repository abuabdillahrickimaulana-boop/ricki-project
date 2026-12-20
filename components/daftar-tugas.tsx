import KartuTugas from "./kartu-tugas";

export default function DaftarTugas({ daftar }: { daftar: { teks: string; selesai: boolean }[] }) {
  return (
    <ul className="flex w-full flex-col gap-3">
      {daftar.map((tugas, index) => (
        <KartuTugas key={index} teks={tugas.teks} selesai={tugas.selesai} />
      ))}
    </ul>
  );
}
