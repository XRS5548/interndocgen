"use client";

import { Archive, Loader2, Trash2 } from "lucide-react";

interface GeneratedHeaderProps {
  fileCount: number;
  onDownloadZIP: () => void;
  onDeleteAll: () => void;
  isZipping: boolean;
  isDeleting: boolean;
}

export function GeneratedHeader({
  fileCount,
  onDownloadZIP,
  onDeleteAll,
  isZipping,
  isDeleting,
}: GeneratedHeaderProps) {
  return (
    <div className="flex justify-between items-center flex-wrap gap-5 mb-10">
      <div>
        <h1 className="text-4xl font-bold">Generated Letters</h1>
        <p className="text-zinc-400 mt-2">
          All generated offer letters and certificates
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onDeleteAll}
          disabled={isDeleting || fileCount === 0}
          className="
            bg-red-600
            hover:bg-red-500
            disabled:bg-zinc-800
            disabled:text-zinc-500
            disabled:cursor-not-allowed
            px-6
            py-3
            rounded-2xl
            flex
            items-center
            gap-2
            transition
          "
        >
          {isDeleting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 size={18} />
              Delete All ({fileCount})
            </>
          )}
        </button>

        <button
          onClick={onDownloadZIP}
          disabled={isZipping || fileCount === 0}
          className="
            bg-blue-600
            hover:bg-blue-500
            disabled:bg-zinc-800
            disabled:text-zinc-500
            disabled:cursor-not-allowed
            px-6
            py-3
            rounded-2xl
            flex
            items-center
            gap-2
            transition
          "
        >
          {isZipping ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Creating ZIP...
            </>
          ) : (
            <>
              <Archive size={18} />
              Download All ({fileCount})
            </>
          )}
        </button>
      </div>
    </div>
  );
}