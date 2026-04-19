import { useState, useEffect } from 'react';
import { HiOutlineDocumentText, HiOutlinePlus } from 'react-icons/hi2';
import { documentsAPI } from '../api/client';
import DocumentCard from '../components/documents/DocumentCard';
import UploadModal from '../components/documents/UploadModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';
import { useAuth } from '../contexts/AuthContext';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await documentsAPI.getAll();
      setDocuments(res.data.documents || []);
    } catch (err) {
      setToast({ message: 'Failed to load documents', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      await documentsAPI.upload(formData);
      setToast({ message: 'Document uploaded and processed successfully!', type: 'success' });
      fetchDocuments();
    } catch (err) {
      const msg = err.response?.data?.error || 'Upload failed';
      setToast({ message: msg, type: 'error' });
      throw err; // re-throw so modal knows it failed
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await documentsAPI.delete(id);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
      setToast({ message: 'Document deleted', type: 'info' });
    } catch (err) {
      setToast({ message: 'Failed to delete document', type: 'error' });
    }
  };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-header flex items-center gap-2">
            <HiOutlineDocumentText className="w-7 h-7 text-blue-400" />
            Documents
          </h1>
          <p className="page-subtitle">Manage your organization's knowledge base</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-5 h-5" />
          Upload Document
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" text="Loading documents..." />
        </div>
      ) : documents.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <DocumentCard key={doc._id} document={doc} onDelete={user?.role === 'admin' ? handleDelete : undefined} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-16 text-center">
          <HiOutlineDocumentText className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-300 mb-2">No documents yet</h3>
          <p className="text-sm text-gray-500 mb-6">Upload your first document to start building your knowledge base</p>
          <button onClick={() => setShowUpload(true)} className="btn-primary">
            Upload Document
          </button>
        </div>
      )}

      <UploadModal isOpen={showUpload} onClose={() => setShowUpload(false)} onUpload={handleUpload} />
    </div>
  );
};

export default DocumentsPage;
