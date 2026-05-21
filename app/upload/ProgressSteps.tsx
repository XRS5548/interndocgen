"use client";

import { CheckCircle2, Loader2 } from "lucide-react";

type Step = "upload" | "parse" | "generate" | "zip" | "complete";

interface ProgressStepsProps {
  currentStep: Step;
}

export function ProgressSteps({ currentStep }: ProgressStepsProps) {
  const steps: { name: Step; label: string }[] = [
    { name: "upload", label: "Upload Excel" },
    { name: "parse", label: "Parse Data" },
    { name: "generate", label: "Generate Documents" },
    { name: "zip", label: "Create ZIP" },
  ];

  const getStepStatus = (stepName: Step) => {
    const stepOrder: Step[] = ["upload", "parse", "generate", "zip"];
    const currentIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(stepName);
    
    if (currentIndex > stepIndex) return "completed";
    if (currentIndex === stepIndex) return "active";
    return "pending";
  };

  const StepIndicator = ({ stepName, label }: { stepName: Step; label: string }) => {
    const status = getStepStatus(stepName);
    const stepOrder: Step[] = ["upload", "parse", "generate", "zip"];
    const stepNumber = stepOrder.indexOf(stepName) + 1;
    
    return (
      <div className="flex items-center gap-3">
        <div className={`
          w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
          ${status === "completed" ? "bg-green-500 text-white" : ""}
          ${status === "active" ? "bg-blue-500 text-white" : ""}
          ${status === "pending" ? "bg-zinc-800 text-zinc-500" : ""}
        `}>
          {status === "completed" ? (
            <CheckCircle2 size={18} />
          ) : (
            <span>{stepNumber}</span>
          )}
        </div>
        <div>
          <p className={`
            font-medium
            ${status === "active" ? "text-blue-400" : ""}
            ${status === "completed" ? "text-green-400" : ""}
            ${status === "pending" ? "text-zinc-500" : ""}
          `}>
            {label}
          </p>
          {status === "active" && (
            <p className="text-xs text-zinc-500 mt-0.5">
              {currentStep === "upload" && "Uploading and parsing Excel..."}
              {currentStep === "parse" && "Processing student data..."}
              {currentStep === "generate" && "Creating documents..."}
              {currentStep === "zip" && "Packaging files..."}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-8 rounded-3xl bg-zinc-900 border border-zinc-800 p-6">
      <h3 className="font-semibold text-xl mb-6 flex items-center gap-2">
        <Loader2 size={20} className="animate-spin" />
        Processing...
      </h3>
      <div className="space-y-6">
        {steps.map((s) => (
          <StepIndicator key={s.name} stepName={s.name} label={s.label} />
        ))}
      </div>
    </div>
  );
}