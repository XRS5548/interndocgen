"use client";

interface StatsCardsProps {
  totalFiles: number;
}

export function StatsCards({ totalFiles }: StatsCardsProps) {
  return (
    <div className="grid md:grid-cols-3 gap-5 mb-10">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <div className="text-zinc-400">Total Generated</div>
        <div className="text-3xl font-bold mt-3">{totalFiles}</div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <div className="text-zinc-400">PDFs Ready</div>
        <div className="text-3xl font-bold mt-3">{totalFiles}</div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <div className="text-zinc-400">Status</div>
        <div className="text-green-400 mt-3 font-semibold">
          {totalFiles > 0 ? "Ready to Download" : "No Files"}
        </div>
      </div>
    </div>
  );
}