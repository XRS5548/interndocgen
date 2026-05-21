"use client";

import { FileText } from "lucide-react";

interface EmptyStateProps {
  onUpload: () => void;
}

export function EmptyState({ onUpload }: EmptyStateProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center">
      <FileText size={48} className="mx-auto text-zinc-600 mb-4" />
      <h3 className="text-xl font-semibold mb-2">No files found</h3>
      <p className="text-zinc-400">
        No offer letters have been generated yet.
      </p>
      <button
        onClick={onUpload}
        className="mt-4 bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-xl transition"
      >
        Upload Excel to Generate
      </button>
    </div>
  );
}