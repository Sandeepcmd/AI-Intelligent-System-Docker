import { useState, useRef } from 'react';
import { HiOutlineCloudArrowUp, HiOutlineXMark, HiOutlineDocumentText } from 'react-icons/hi2';
import LoadingSpinner from '../common/LoadingSpinner';

const UploadModal = ({ isOpen, onClose, onUpload }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) validateAndSetFile(droppedFile);
  };

  const validateAndSetFile = (f) => {
    const allowed = ['.pdf', '.docx', '.txt'];
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    if (allowed.includes(ext)) {
      setFile(f);
    } else {
      alert('Only PDF, DOCX, and TXT files are allowed');
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      await onUpload(file);
      setFile(null);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative glass-card w-full max-w-lg p-8 animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-300 transition-colors">
          <HiOutlineXMark className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-1">Upload Document</h2>
        <p className="text-sm text-gray-400 mb-6">Upload PDF, DOCX, or TXT files to your knowledge base</p>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
            dragOver
              ? 'border-primary-500 bg-primary-500/5'
              : file
              ? 'border-emerald-500/50 bg-emerald-500/5'
              : 'border-dark-700 hover:border-dark-500 hover:bg-dark-850'
          }`}
        >
          {file ? (
            <div className="flex flex-col items-center gap-3">
              <HiOutlineDocumentText className="w-10 h-10 text-emerald-400" />
              <p className="text-sm font-medium text-gray-200">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <HiOutlineCloudArrowUp className="w-10 h-10 text-gray-500" />
              <p className="text-sm text-gray-400">
                Drop your file here, or <span className="text-primary-400 font-medium">browse</span>
              </p>
              <p className="text-xs text-gray-600">PDF, DOCX, TXT • Max 50MB</p>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => e.target.files[0] && validateAndSetFile(e.target.files[0])}
          className="hidden"
        />

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={uploading}>
            Cancel
          </button>
          <button onClick={handleSubmit} className="btn-primary flex-1" disabled={!file || uploading}>
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <LoadingSpinner size="sm" /> Processing...
              </span>
            ) : (
              'Upload & Process'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
