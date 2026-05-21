"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GeneratedHeader } from "./GeneratedHeader"; 
import { StatsCards } from "./generated/StatsCards";
import { ErrorAlert } from "./generated/ErrorAlert"; 
import { FileList } from "./generated/FileList"; 
import { EmptyState } from "./generated/EmptyState";
import { DeleteConfirmModal } from "./generated/DeleteConfirmModal"; 
import { Loader2 } from "lucide-react";

interface GeneratedFile {
  name: string;
  offerId: string;
  file: string;
}

export default function GeneratedPage() {
  const router = useRouter();
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchGeneratedFiles();

    // Add beforeunload event listener for page close
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (files.length > 0) {
        e.preventDefault();
        e.returnValue = "You have generated files. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [files.length]);

  const fetchGeneratedFiles = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/get-generated-files");

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setFiles(data.files || []);
        if (data.files?.length === 0) {
          setError("No generated files found. Please generate some offer letters first.");
        }
      } else {
        throw new Error(data.error || "Failed to fetch files");
      }
    } catch (err) {
      console.error("Error fetching files:", err);
      setError(err instanceof Error ? err.message : "Failed to load generated files");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (file: GeneratedFile) => {
    try {
      setDownloading(file.offerId);
      
      const response = await fetch(`/api/download-pdf?fileName=${encodeURIComponent(file.file)}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${file.name}_${file.offerId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading PDF:", err);
      setError(err instanceof Error ? err.message : "Failed to download PDF");
      setTimeout(() => setError(null), 5000);
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadZIP = async () => {
    if (files.length === 0) {
      setError("No files to zip");
      setTimeout(() => setError(null), 5000);
      return;
    }

    try {
      setZipping(true);
      setError(null);

      const response = await fetch("/api/create-zip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ files }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `offer_letters_${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error("Error creating ZIP:", err);
      setError(err instanceof Error ? err.message : "Failed to create ZIP archive");
      setTimeout(() => setError(null), 5000);
    } finally {
      setZipping(false);
    }
  };

  const handleDeleteAll = async () => {
    try {
      setDeleting(true);
      setError(null);

      const response = await fetch("/api/delete-all-pdfs", {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setFiles([]);
        setShowDeleteModal(false);
        // Show success message
        const successMsg = document.createElement("div");
        successMsg.className = "fixed bottom-6 right-6 z-50 bg-green-500/90 backdrop-blur-sm text-white px-6 py-3 rounded-2xl animate-in slide-in-from-right-5 duration-300";
        successMsg.innerHTML = `✓ Deleted ${data.deletedCount} files successfully`;
        document.body.appendChild(successMsg);
        setTimeout(() => successMsg.remove(), 3000);
      } else {
        throw new Error(data.error || "Failed to delete files");
      }
    } catch (err) {
      console.error("Error deleting files:", err);
      setError(err instanceof Error ? err.message : "Failed to delete files");
      setTimeout(() => setError(null), 5000);
    } finally {
      setDeleting(false);
    }
  };

  const handleRetry = () => {
    fetchGeneratedFiles();
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Loader2 size={48} className="animate-spin text-blue-500 mb-4" />
            <p className="text-zinc-400">Loading generated letters...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <GeneratedHeader
          fileCount={files.length}
          onDownloadZIP={handleDownloadZIP}
          onDeleteAll={() => setShowDeleteModal(true)}
          isZipping={zipping}
          isDeleting={deleting}
        />

        <StatsCards totalFiles={files.length} />

        {error && <ErrorAlert error={error} onRetry={handleRetry} />}

        {files.length === 0 && !error ? (
          <EmptyState onUpload={() => router.push("/upload")} />
        ) : (
          <FileList
            files={files}
            downloading={downloading}
            onDownloadPDF={handleDownloadPDF}
          />
        )}
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        fileCount={files.length}
        onConfirm={handleDeleteAll}
        onCancel={() => setShowDeleteModal(false)}
        isDeleting={deleting}
      />
    </main>
  );
}