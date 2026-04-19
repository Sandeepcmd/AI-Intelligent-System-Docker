import {
  HiOutlineMicrophone,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineArrowPath,
  HiOutlineTrash,
} from 'react-icons/hi2';

const statusConfig = {
  completed: { icon: HiOutlineCheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Completed' },
  processing: { icon: HiOutlineArrowPath, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Processing' },
  failed: { icon: HiOutlineExclamationCircle, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Failed' },
};

const MeetingCard = ({ meeting, onClick, onDelete }) => {
  const config = statusConfig[meeting.status] || statusConfig.processing;
  const StatusIcon = config.icon;
  const date = new Date(meeting.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className="glass-card-hover p-6 cursor-pointer"
      onClick={() => onClick(meeting)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center">
            <HiOutlineMicrophone className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-200">{meeting.title}</h3>
            <span className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <HiOutlineClock className="w-3 h-3" />
              {date}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg ${config.bg} ${config.color}`}>
            <StatusIcon className={`w-3.5 h-3.5 ${meeting.status === 'processing' ? 'animate-spin' : ''}`} />
            {config.label}
          </span>
          {onDelete && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(meeting._id); }} 
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Delete Meeting"
            >
              <HiOutlineTrash className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {meeting.summary && (
        <p className="text-xs text-gray-400 line-clamp-3 mb-4">{meeting.summary}</p>
      )}

      {meeting.actionItems?.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-2 py-0.5 bg-primary-500/10 text-primary-400 rounded-md border border-primary-500/20">
            {meeting.actionItems.length} action items
          </span>
          {meeting.keyDecisions?.length > 0 && (
            <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded-md border border-amber-500/20">
              {meeting.keyDecisions.length} decisions
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MeetingCard;
