"use client";

import { ArrowRight, Loader2, Download } from "lucide-react";

type ActionType = "offerletter" | "certificate";

interface ActionButtonsProps {
  actionType: ActionType;
  onActionTypeChange: (type: ActionType) => void;
  onGenerate: () => void;
  onDownloadSample: () => void;
  isDisabled: boolean;
  isLoading: boolean;
  currentStep: string;
}

export function ActionButtons({
  actionType,
  onActionTypeChange,
  onGenerate,
  onDownloadSample,
  isDisabled,
  isLoading,
  currentStep,
}: ActionButtonsProps) {
  return (
    <div className="mt-10 space-y-4">
      {/* Dropdown for action type */}
      <div className="flex gap-4 items-center">
        <label className="text-sm font-medium text-zinc-300">Generate:</label>
        <div className="flex gap-2 bg-zinc-900 rounded-2xl p-1">
          <button
            onClick={() => onActionTypeChange("offerletter")}
            className={`
              px-6 py-2 rounded-xl font-medium transition
              ${actionType === "offerletter" 
                ? "bg-blue-600 text-white" 
                : "text-zinc-400 hover:text-white"
              }
            `}
          >
            Offer Letter
          </button>
          <button
            onClick={() => onActionTypeChange("certificate")}
            className={`
              px-6 py-2 rounded-xl font-medium transition
              ${actionType === "certificate" 
                ? "bg-blue-600 text-white" 
                : "text-zinc-400 hover:text-white"
              }
            `}
          >
            Certificate
          </button>
        </div>
      </div>

      {/* Download Sample Button */}
      <button
        onClick={onDownloadSample}
        className="w-full py-3 rounded-2xl font-semibold bg-zinc-800 hover:bg-zinc-700 transition flex justify-center items-center gap-2"
      >
        <Download size={18} />
        Download Sample Excel
      </button>

      {/* Generate Button */}
      <button
        onClick={onGenerate}
        disabled={isDisabled}
        className="
          w-full
          py-4
          rounded-2xl
          font-semibold
          bg-blue-600
          disabled:bg-zinc-800
          disabled:text-zinc-500
          hover:bg-blue-500
          transition
          flex
          justify-center
          items-center
          gap-2
        "
      >
        {isLoading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            {currentStep === "upload" && "Uploading..."}
            {currentStep === "parse" && "Parsing..."}
            {currentStep === "generate" && "Generating..."}
            {currentStep === "zip" && "Creating ZIP..."}
            {currentStep === "complete" && "Complete! Redirecting..."}
          </>
        ) : (
          <>
            Generate {actionType === "offerletter" ? "Offer Letters" : "Certificates"}
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </div>
  );
}