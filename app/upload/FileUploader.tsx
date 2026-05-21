"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileSpreadsheet, CheckCircle2, X } from "lucide-react";

interface FileUploaderProps {
  file: File | null;
  loading: boolean;
  onFileSelect: (file: File | null) => void;
  onError: (error: string) => void;
}

export function FileUploader({ file, loading, onFileSelect, onError }: FileUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selected = acceptedFiles[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        onError("File size should be less than 10MB");
        return;
      }
      onFileSelect(selected);
    }
  }, [onFileSelect, onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`
          border-2
          border-dashed
          rounded-3xl
          p-14
          text-center
          cursor-pointer
          transition
          ${
            isDragActive
              ? "border-blue-500 bg-blue-500/10"
              : "border-zinc-800 bg-zinc-900"
          }
          ${loading ? "opacity-50 pointer-events-none" : ""}
          hover:border-blue-500
        `}
      >
        <input {...getInputProps()} disabled={loading} />

        <div className="flex justify-center">
          <div className="
            w-20
            h-20
            rounded-full
            bg-zinc-800
            flex
            items-center
            justify-center">
            <UploadCloud size={35} />
          </div>
        </div>

        <h2 className="mt-6 text-2xl font-semibold">
          {isDragActive ? "Drop file here..." : "Drag & Drop Excel File"}
        </h2>

        <p className="text-zinc-400 mt-3">or click to browse</p>

        <p className="text-sm text-zinc-500 mt-6">Supported: .xlsx .xls (Max 10MB)</p>
      </div>

      {/* selected file */}
      {file && (
        <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-4 items-center">
              <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center">
                <FileSpreadsheet className="text-green-400" />
              </div>
              <div>
                <div className="font-medium">{file.name}</div>
                <div className="text-sm text-zinc-400">
                  {(file.size / 1024).toFixed(2)} KB
                </div>
              </div>
            </div>

            <button
              onClick={() => !loading && onFileSelect(null)}
              disabled={loading}
              className="p-2 rounded-xl hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed">
              <X size={18} />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-green-400">
            <CheckCircle2 size={18} />
            File uploaded successfully
          </div>
        </div>
      )}
    </div>
  );
}