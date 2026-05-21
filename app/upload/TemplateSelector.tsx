"use client";

import { useState, useEffect } from "react";
import { FileText, ChevronDown, Eye, X, Plus, Trash2, Edit, Save } from "lucide-react";

interface Template {
  id: number;
  name: string;
  description: string;
  htmlContent: string;
  type: string;
  isActive: number;
  createdAt: string;
}

interface TemplateSelectorProps {
  selectedTemplate: string;
  onTemplateSelect: (templateId: number, templateName: string) => void;
  actionType: "offerletter" | "certificate";
}

export function TemplateSelector({ selectedTemplate, onTemplateSelect, actionType }: TemplateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [selectedTemplateObj, setSelectedTemplateObj] = useState<Template | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    htmlContent: "",
    type: "offerletter" as "offerletter" | "certificate",
  });

  // Fetch templates based on action type
  useEffect(() => {
    fetchTemplates();
  }, [actionType]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/templates?type=${actionType}`);
      const data = await res.json();
      if (data.success) {
        setTemplates(data.templates);
        // Auto-select first template if none selected
        if (data.templates.length > 0 && !selectedTemplate) {
          onTemplateSelect(data.templates[0].id, data.templates[0].name);
        }
      }
    } catch (error) {
      console.error("Error fetching templates:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    onTemplateSelect(template.id, template.name);
    setIsOpen(false);
  };

  const handlePreview = async (template: Template) => {
    try {
      const res = await fetch(`/api/templates/preview?id=${template.id}`);
      const html = await res.text();
      setPreviewHtml(html);
      setShowPreview(true);
    } catch (error) {
      console.error("Error loading preview:", error);
    }
  };

  const handleCreateTemplate = async () => {
    if (!formData.name || !formData.htmlContent) {
      alert("Name and HTML content are required");
      return;
    }

    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          type: actionType,
        }),
      });

      const data = await res.json();
      
      if (data.success) {
        await fetchTemplates();
        setShowCreateModal(false);
        setFormData({ name: "", description: "", htmlContent: "", type: actionType });
        alert("Template created successfully!");
      } else {
        alert(data.error || "Failed to create template");
      }
    } catch (error) {
      console.error("Error creating template:", error);
      alert("Failed to create template");
    }
  };

  const handleEditTemplate = async () => {
    if (!selectedTemplateObj || !formData.name || !formData.htmlContent) {
      alert("Name and HTML content are required");
      return;
    }

    try {
      const res = await fetch(`/api/templates/${selectedTemplateObj.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      
      if (data.success) {
        await fetchTemplates();
        setShowEditModal(false);
        setSelectedTemplateObj(null);
        setFormData({ name: "", description: "", htmlContent: "", type: actionType });
        alert("Template updated successfully!");
      } else {
        alert(data.error || "Failed to update template");
      }
    } catch (error) {
      console.error("Error updating template:", error);
      alert("Failed to update template");
    }
  };

  const handleDeleteTemplate = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/templates?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      
      if (data.success) {
        await fetchTemplates();
        if (selectedTemplate === name) {
          onTemplateSelect(0, "");
        }
        alert("Template deleted successfully!");
      } else {
        alert(data.error || "Failed to delete template");
      }
    } catch (error) {
      console.error("Error deleting template:", error);
      alert("Failed to delete template");
    }
  };

  const openEditModal = (template: Template) => {
    setSelectedTemplateObj(template);
    setFormData({
      name: template.name,
      description: template.description || "",
      htmlContent: template.htmlContent,
      type: template.type as "offerletter" | "certificate",
    });
    setShowEditModal(true);
  };

  const selectedTemplateData = templates.find(t => t.name === selectedTemplate);

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-zinc-300 mb-2">
        Choose Template
      </label>
      
      <div className="flex gap-3">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-between hover:border-zinc-700 transition"
        >
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-blue-400" />
            <span>
              {selectedTemplateData ? selectedTemplateData.name : "Select a template..."}
            </span>
          </div>
          <ChevronDown size={20} className={`transform transition ${isOpen ? "rotate-180" : ""}`} />
        </button>
        
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-3 bg-green-600 hover:bg-green-500 rounded-2xl transition flex items-center gap-2"
        >
          <Plus size={20} />
          New
        </button>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-4 text-center text-zinc-500">Loading templates...</div>
          ) : templates.length === 0 ? (
            <div className="p-4 text-center text-zinc-500">
              No templates found. Click "New" to create one.
            </div>
          ) : (
            templates.map((template) => (
              <div
                key={template.id}
                className="p-3 hover:bg-zinc-800 cursor-pointer transition flex items-center justify-between group"
              >
                <div
                  className="flex-1 flex items-center gap-3"
                  onClick={() => handleTemplateSelect(template)}
                >
                  <FileText size={18} className="text-zinc-400" />
                  <div>
                    <div className="font-medium">{template.name}</div>
                    {template.description && (
                      <div className="text-xs text-zinc-500">{template.description}</div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreview(template);
                    }}
                    className="px-3 py-1 text-sm bg-zinc-800 rounded-lg hover:bg-zinc-700 flex items-center gap-2"
                  >
                    <Eye size={14} />
                    Preview
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(template);
                    }}
                    className="px-3 py-1 text-sm bg-blue-600 rounded-lg hover:bg-blue-500 flex items-center gap-2"
                  >
                    <Edit size={14} />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTemplate(template.id, template.name);
                    }}
                    className="px-3 py-1 text-sm bg-red-600 rounded-lg hover:bg-red-500 flex items-center gap-2"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="text-xl font-semibold">Create New Template</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-zinc-800 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500"
                  placeholder="e.g., Standard Offer Letter"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500"
                  rows={2}
                  placeholder="Brief description of this template"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  HTML Content *
                </label>
                <textarea
                  value={formData.htmlContent}
                  onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500 font-mono text-sm"
                  rows={15}
                  placeholder={`<html>
  <body>
    <h1>Offer Letter</h1>
    <p>Dear {{name}},</p>
    <p>We are pleased to offer you the position of {{position}}...</p>
  </body>
</html>`}
                />
                <p className="text-xs text-zinc-500 mt-2">
                  Available placeholders: {"{{name}}"}, {"{{email}}"}, {"{{position}}"}, {"{{duration}}"}, 
                  {"{{doj}}"}, {"{{offerId}}"}, {"{{location}}"}, {"{{hrName}}"}, {"{{date}}"}
                </p>
              </div>
            </div>
            <div className="flex gap-3 p-4 border-t border-zinc-800">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTemplate}
                className="flex-1 px-4 py-2 bg-blue-600 rounded-xl hover:bg-blue-500 transition flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {showEditModal && selectedTemplateObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="text-xl font-semibold">Edit Template</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-zinc-800 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500"
                  rows={2}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  HTML Content *
                </label>
                <textarea
                  value={formData.htmlContent}
                  onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500 font-mono text-sm"
                  rows={15}
                />
              </div>
            </div>
            <div className="flex gap-3 p-4 border-t border-zinc-800">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-2 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleEditTemplate}
                className="flex-1 px-4 py-2 bg-blue-600 rounded-xl hover:bg-blue-500 transition flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Update Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="text-xl font-semibold">Template Preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-zinc-800 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-white">
              <iframe
                srcDoc={previewHtml}
                className="w-full h-full min-h-[500px] border-0"
                title="Template Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}