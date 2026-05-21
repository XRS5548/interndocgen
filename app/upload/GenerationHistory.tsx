"use client";

import { useState, useEffect } from "react";
import { Calendar, FileText, CheckCircle, XCircle, Clock, Eye, Download, RefreshCw, X } from "lucide-react";

interface GenerationBatch {
  id: number;
  batchId: string;
  templateName: string;
  documentType: string;
  totalStudents: number;
  successfulGenerations: number;
  failedGenerations: number;
  status: string;
  zipFileName: string;
  startedAt: string;
  completedAt: string;
}

export function GenerationHistory() {
  const [history, setHistory] = useState<GenerationBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<GenerationBatch | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/generate/history?limit=20");
      const data = await res.json();
      if (data.success) {
        setHistory(data.history);
      }
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400 bg-green-400/10";
      case "failed":
        return "text-red-400 bg-red-400/10";
      case "partial":
        return "text-yellow-400 bg-yellow-400/10";
      case "processing":
        return "text-blue-400 bg-blue-400/10";
      default:
        return "text-zinc-400 bg-zinc-400/10";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={16} />;
      case "failed":
        return <XCircle size={16} />;
      case "partial":
        return <Clock size={16} />;
      case "processing":
        return <RefreshCw size={16} className="animate-spin" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="mt-10 rounded-3xl bg-zinc-900 border border-zinc-800 p-6">
      <h3 className="font-semibold text-xl mb-6 flex items-center gap-2">
        <FileText size={20} />
        Generation History
      </h3>

      {loading ? (
        <div className="text-center text-zinc-500 py-8">Loading history...</div>
      ) : history.length === 0 ? (
        <div className="text-center text-zinc-500 py-8">No generations yet</div>
      ) : (
        <div className="space-y-4">
          {history.map((batch) => (
            <div
              key={batch.id}
              className="border border-zinc-800 rounded-2xl p-4 hover:bg-zinc-800/50 transition cursor-pointer"
              onClick={() => setSelectedBatch(batch)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-xl text-sm flex items-center gap-2 ${getStatusColor(batch.status)}`}>
                    {getStatusIcon(batch.status)}
                    <span className="capitalize">{batch.status}</span>
                  </div>
                  <span className="text-sm text-zinc-500">{batch.batchId}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Download ZIP if available
                    if (batch.zipFileName) {
                      window.location.href = `/api/download-zip?file=${batch.zipFileName}`;
                    }
                  }}
                  className="p-2 hover:bg-zinc-700 rounded-xl transition"
                  disabled={!batch.zipFileName}
                >
                  <Download size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-zinc-500">Template</p>
                  <p className="font-medium">{batch.templateName}</p>
                </div>
                <div>
                  <p className="text-zinc-500">Type</p>
                  <p className="font-medium capitalize">{batch.documentType}</p>
                </div>
                <div>
                  <p className="text-zinc-500">Students</p>
                  <p className="font-medium">
                    {batch.successfulGenerations} / {batch.totalStudents}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Date</p>
                  <p className="font-medium text-sm">{formatDate(batch.startedAt)}</p>
                </div>
              </div>

              {batch.failedGenerations > 0 && (
                <div className="mt-3 text-sm text-yellow-400 flex items-center gap-2">
                  <Clock size={14} />
                  {batch.failedGenerations} failed {batch.failedGenerations === 1 ? "student" : "students"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Batch Details Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="text-xl font-semibold">Batch Details</h3>
              <button
                onClick={() => setSelectedBatch(null)}
                className="p-2 hover:bg-zinc-800 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-zinc-500 text-sm">Batch ID</p>
                  <p className="font-mono text-sm">{selectedBatch.batchId}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-sm">Status</p>
                  <div className={`inline-flex px-3 py-1 rounded-xl text-sm items-center gap-2 ${getStatusColor(selectedBatch.status)}`}>
                    {getStatusIcon(selectedBatch.status)}
                    <span className="capitalize">{selectedBatch.status}</span>
                  </div>
                </div>
                <div>
                  <p className="text-zinc-500 text-sm">Started At</p>
                  <p>{formatDate(selectedBatch.startedAt)}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-sm">Completed At</p>
                  <p>{selectedBatch.completedAt ? formatDate(selectedBatch.completedAt) : "-"}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-sm">Total Students</p>
                  <p className="text-xl font-semibold">{selectedBatch.totalStudents}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-sm">Successful</p>
                  <p className="text-xl font-semibold text-green-400">{selectedBatch.successfulGenerations}</p>
                </div>
              </div>

              {selectedBatch.zipFileName && (
                <button
                  onClick={() => {
                    window.location.href = `/api/download-zip?file=${selectedBatch.zipFileName}`;
                  }}
                  className="w-full mt-4 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Download ZIP
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}