import { useState, useEffect, useRef } from 'react';
import { HiOutlineMicrophone, HiOutlinePlus, HiOutlineXMark } from 'react-icons/hi2';
import { meetingsAPI } from '../api/client';
import MeetingCard from '../components/meetings/MeetingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';
import { useAuth } from '../contexts/AuthContext';

const MeetingsPage = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [toast, setToast] = useState(null);
  const [uploadForm, setUploadForm] = useState({ title: '', file: null });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchMeetings();
    // Poll for processing status
    const interval = setInterval(fetchMeetings, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchMeetings = async () => {
    try {
      const res = await meetingsAPI.getAll();
      setMeetings(res.data.meetings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file || !uploadForm.title) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('audio', uploadForm.file);
      formData.append('title', uploadForm.title);
      await meetingsAPI.upload(formData);
      setToast({ message: 'Meeting audio uploaded! Processing will take a few minutes.', type: 'success' });
      setShowUpload(false);
      setUploadForm({ title: '', file: null });
      fetchMeetings();
    } catch (err) {
      setToast({ message: 'Upload failed', type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this meeting?')) return;
    
    try {
      await meetingsAPI.delete(id);
      setMeetings(meetings.filter(m => m._id !== id));
      setToast({ message: 'Meeting deleted successfully', type: 'success' });
      if (selectedMeeting?._id === id) {
        setSelectedMeeting(null);
      }
    } catch (err) {
      setToast({ message: 'Failed to delete meeting', type: 'error' });
    }
  };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-header flex items-center gap-2">
            <HiOutlineMicrophone className="w-7 h-7 text-purple-400" />
            Meeting Summaries
          </h1>
          <p className="page-subtitle">Upload meeting recordings for AI transcription and summarization</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-5 h-5" />
          Upload Meeting
        </button>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUpload(false)} />
          <div className="relative glass-card w-full max-w-lg p-8 animate-slide-up">
            <button onClick={() => setShowUpload(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-300">
              <HiOutlineXMark className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Upload Meeting Audio</h2>
            <form onSubmit={handleUpload} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Meeting Title</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="input-field"
                  placeholder="Weekly Standup - March 15"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Audio File</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-dark-700 rounded-xl p-6 text-center cursor-pointer hover:border-dark-500 transition-colors"
                >
                  {uploadForm.file ? (
                    <p className="text-sm text-gray-300">{uploadForm.file.name}</p>
                  ) : (
                    <div>
                      <HiOutlineMicrophone className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Click to select audio file</p>
                      <p className="text-xs text-gray-600 mt-1">MP3, WAV, M4A • Max 100MB</p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav,.m4a"
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
                  className="hidden"
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload & Process'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Meeting Detail Modal */}
      {selectedMeeting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedMeeting(null)} />
          <div className="relative glass-card w-full max-w-3xl max-h-[80vh] overflow-y-auto p-8 animate-slide-up">
            <button onClick={() => setSelectedMeeting(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-300">
              <HiOutlineXMark className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-1">{selectedMeeting.title}</h2>
            <p className="text-sm text-gray-500 mb-6">
              {new Date(selectedMeeting.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            {selectedMeeting.summary && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Summary</h3>
                <p className="text-sm text-gray-400 leading-relaxed bg-dark-850 rounded-xl p-4 border border-dark-800">{selectedMeeting.summary}</p>
              </div>
            )}

            {selectedMeeting.actionItems?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Action Items</h3>
                <div className="space-y-2">
                  {selectedMeeting.actionItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-dark-850 rounded-xl border border-dark-800">
                      <span className="text-primary-400 text-sm font-bold mt-0.5">{i + 1}.</span>
                      <div>
                        <p className="text-sm text-gray-300">{item.item}</p>
                        <div className="flex gap-3 mt-1">
                          {item.assignee && <span className="text-xs text-gray-500">Assignee: {item.assignee}</span>}
                          {item.deadline && <span className="text-xs text-gray-500">Deadline: {item.deadline}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedMeeting.keyDecisions?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Key Decisions</h3>
                <ul className="space-y-2">
                  {selectedMeeting.keyDecisions.map((decision, i) => (
                    <li key={i} className="text-sm text-gray-400 bg-dark-850 rounded-xl p-3 border border-dark-800 flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      {decision}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedMeeting.transcript && (
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Transcript</h3>
                <div className="text-sm text-gray-400 bg-dark-850 rounded-xl p-4 border border-dark-800 max-h-64 overflow-y-auto whitespace-pre-wrap">
                  {selectedMeeting.transcript}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Meeting List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" text="Loading meetings..." />
        </div>
      ) : meetings.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {meetings.map((meeting) => (
            <MeetingCard 
              key={meeting._id} 
              meeting={meeting} 
              onClick={setSelectedMeeting} 
              onDelete={user?.role === 'admin' ? handleDelete : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="glass-card p-16 text-center">
          <HiOutlineMicrophone className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-300 mb-2">No meetings yet</h3>
          <p className="text-sm text-gray-500 mb-6">Upload a meeting recording to get AI-powered summaries</p>
          <button onClick={() => setShowUpload(true)} className="btn-primary">Upload Meeting</button>
        </div>
      )}
    </div>
  );
};

export default MeetingsPage;
