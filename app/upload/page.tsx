"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUploader } from "./FileUploader";
import { ProgressSteps } from "./ProgressSteps";
import { TemplateSelector } from "./TemplateSelector"; 
import { ActionButtons } from "./ActionButtons";
import { RequiredColumns } from "./RequiredColumns";
import { X } from "lucide-react";

type Step = "upload" | "parse" | "generate" | "zip" | "complete";
type ActionType = "offerletter" | "certificate";

interface Student {
  name: string;
  email: string;
  position: string;
  duration: string;
  doj: string;
  offerId: string;
  location: string;
  hrName: string;
}

interface UploadResponse {
  success: boolean;
  data?: Student[];
  error?: string;
}

interface GenerateResponse {
  success: boolean;
  total?: number;
  files?: Array<{
    name: string;
    offerId: string;
    file: string;
  }>;
  error?: string;
}

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [step, setStep] = useState<Step>("upload");
  const [error, setError] = useState<string | null>(null);
  const [actionType, setActionType] = useState<ActionType>("offerletter");
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>("");

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  const handleGenerate = async () => {
    if (!file) {
      showError("Please select a file first");
      return;
    }

    if (!selectedTemplateId) {
      showError("Please select a template first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setStep("upload");
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error(`Upload failed: ${uploadRes.statusText}`);
      }

      const uploadData: UploadResponse = await uploadRes.json();

      if (!uploadData.success || !uploadData.data) {
        throw new Error(uploadData.error || "Failed to parse Excel file");
      }

      setStep("parse");
      setStudents(uploadData.data);

      await new Promise(resolve => setTimeout(resolve, 500));

      setStep("generate");
      
      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          students: uploadData.data,
          actionType: actionType,
          templateId: selectedTemplateId,
        }),
      });

      if (!generateRes.ok) {
        throw new Error(`Generation failed: ${generateRes.statusText}`);
      }

      const generateData: GenerateResponse = await generateRes.json();

      if (!generateData.success) {
        throw new Error(generateData.error || "Failed to generate documents");
      }

      setStep("zip");
      
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep("complete");
      
      setTimeout(() => {
        router.push("/generated");
      }, 1000);

    } catch (err) {
      console.error("Error in handleGenerate:", err);
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      showError(errorMessage);
      setStep("upload");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSample = () => {
    fetch("/api/download-sample")
      .then(res => res.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sample_students.xlsx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      })
      .catch(err => {
        console.error("Error downloading sample:", err);
        showError("Failed to download sample file");
      });
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold">Generate Documents</h1>
          <p className="text-zinc-400 mt-2">
            Upload your data sheet to generate offer letters or certificates in bulk.
          </p>
        </div>

        <TemplateSelector 
          selectedTemplate={selectedTemplateName}
          onTemplateSelect={(id, name) => {
            setSelectedTemplateId(id);
            setSelectedTemplateName(name);
          }}
          actionType={actionType}
        />

        <FileUploader
          file={file}
          loading={loading}
          onFileSelect={setFile}
          onError={showError}
        />

        <RequiredColumns />

        {loading && <ProgressSteps currentStep={step} />}

        <ActionButtons
          actionType={actionType}
          onActionTypeChange={setActionType}
          onGenerate={handleGenerate}
          onDownloadSample={handleDownloadSample}
          isDisabled={!file || loading || !selectedTemplateId}
          isLoading={loading}
          currentStep={step}
        />

        {error && (
          <div className="fixed bottom-6 right-6 z-50 bg-red-500/90 backdrop-blur-sm text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-lg animate-in slide-in-from-right-5 duration-300">
            <X size={18} className="cursor-pointer" onClick={() => setError(null)} />
            <span>{error}</span>
          </div>
        )}

        {step === "complete" && !loading && (
          <div className="mt-4 text-center text-green-400 text-sm animate-in fade-in duration-500">
            ✓ All files generated successfully! Redirecting...
          </div>
        )}
      </div>
    </main>
  );
}