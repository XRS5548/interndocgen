"use client";

import { AlertCircle } from "lucide-react";

interface ErrorAlertProps {
  error: string;
  onRetry: () => void;
}

export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  return (
    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-2xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <AlertCircle size={20} className="text-red-400" />
        <span className="text-red-400">{error}</span>
      </div>
      <button
        onClick={onRetry}
        className="text-sm bg-red-500/20 hover:bg-red-500/30 px-3 py-1 rounded-lg transition"
      >
        Retry
      </button>
    </div>
  );
}