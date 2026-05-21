"use client";

import { AlertTriangle, Loader2, X } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  fileCount: number;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

export function DeleteConfirmModal({
  isOpen,
  fileCount,
  onConfirm,
  onCancel,
  isDeleting,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-900 rounded-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
              <AlertTriangle className="text-red-500" size={20} />
            </div>
            <h3 className="text-xl font-semibold">Delete All Files</h3>
          </div>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="p-2 hover:bg-zinc-800 rounded-xl transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-zinc-300 mb-4">
            Are you sure you want to delete all <strong>{fileCount}</strong> generated files?
          </p>
          <p className="text-sm text-red-400 mb-6">
            ⚠️ This action cannot be undone. All PDF files will be permanently deleted from the server.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="flex-1 px-4 py-2 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="flex-1 px-4 py-2 bg-red-600 rounded-xl hover:bg-red-500 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                "Yes, Delete All"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}