"use client";

import { FileText, CheckCircle2, Download, Loader2 } from "lucide-react";

interface GeneratedFile {
  name: string;
  offerId: string;
  file: string;
}

interface FileListProps {
  files: GeneratedFile[];
  downloading: string | null;
  onDownloadPDF: (file: GeneratedFile) => void;
}

export function FileList({ files, downloading, onDownloadPDF }: FileListProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
      <div className="divide-y divide-zinc-800">
        {files.map((file) => (
          <div
            key={file.offerId}
            className="
              p-6
              flex
              justify-between
              items-center
              hover:bg-zinc-800/50
              transition
            "
          >
            <div className="flex gap-5 items-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex justify-center items-center">
                <FileText className="text-blue-400" />
              </div>

              <div>
                <div className="font-semibold">{file.name}</div>
                <div className="text-zinc-400 text-sm">
                  Offer Letter
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  ID: {file.offerId}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-green-400 flex gap-2 items-center">
                <CheckCircle2 size={18} />
                <span className="hidden sm:inline">Generated</span>
              </div>

              <button
                onClick={() => onDownloadPDF(file)}
                disabled={downloading === file.offerId}
                className="
                  bg-blue-600
                  hover:bg-blue-500
                  disabled:bg-zinc-700
                  disabled:cursor-not-allowed
                  p-3
                  rounded-xl
                  transition
                "
              >
                {downloading === file.offerId ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}