import { HiOutlineDocumentText, HiOutlineTrash, HiOutlineClock, HiOutlineUser } from 'react-icons/hi2';

const fileTypeColors = {
  pdf: 'text-red-400 bg-red-500/10 border-red-500/20',
  docx: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  txt: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

const DocumentCard = ({ document, onDelete }) => {
  const color = fileTypeColors[document.fileType] || fileTypeColors.txt;
  const date = new Date(document.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="glass-card-hover p-5 flex items-start gap-4 group">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${color}`}>
        <HiOutlineDocumentText className="w-6 h-6" />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-200 truncate">{document.name}</h3>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <HiOutlineUser className="w-3.5 h-3.5" />
            {document.uploadedBy?.name || 'Unknown'}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <HiOutlineClock className="w-3.5 h-3.5" />
            {date}
          </span>
        </div>
        <div className="flex gap-2 mt-3">
          <span className={`text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-md border ${color}`}>
            {document.fileType}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-dark-800 text-gray-400 border border-dark-700">
            {document.chunkCount} chunks
          </span>
        </div>
      </div>

      {onDelete && (
        <button
          onClick={() => onDelete(document._id)}
          className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-gray-500 hover:text-red-400
                     hover:bg-red-500/10 transition-all duration-200"
        >
          <HiOutlineTrash className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default DocumentCard;
