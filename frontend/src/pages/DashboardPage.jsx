import { useState, useEffect } from 'react';
import {
  HiOutlineDocumentText,
  HiOutlineChatBubbleLeftRight,
  HiOutlineMicrophone,
  HiOutlineUserGroup,
  HiOutlineArrowTrendingUp,
  HiOutlineSparkles,
} from 'react-icons/hi2';
import { useAuth } from '../contexts/AuthContext';
import { documentsAPI, chatAPI, meetingsAPI } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentChats, setRecentChats] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [docsRes, chatsRes, meetingsRes] = await Promise.all([
        documentsAPI.getAll(),
        chatAPI.getHistory(1, 5),
        meetingsAPI.getAll(),
      ]);

      setStats({
        documents: docsRes.data.count || 0,
        chats: chatsRes.data.pagination?.total || 0,
        meetings: meetingsRes.data.count || 0,
      });
      setRecentChats(chatsRes.data.history || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setStats({ documents: 0, chats: 0, meetings: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Documents',
      value: stats?.documents || 0,
      icon: HiOutlineDocumentText,
      gradient: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'AI Queries',
      value: stats?.chats || 0,
      icon: HiOutlineChatBubbleLeftRight,
      gradient: 'from-primary-500 to-purple-500',
      bg: 'bg-primary-500/10',
    },
    {
      label: 'Meetings',
      value: stats?.meetings || 0,
      icon: HiOutlineMicrophone,
      gradient: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-500/10',
    },
    {
      label: 'Knowledge Score',
      value: `${Math.min(100, (stats?.documents || 0) * 10 + (stats?.meetings || 0) * 5)}%`,
      icon: HiOutlineArrowTrendingUp,
      gradient: 'from-emerald-500 to-teal-500',
      bg: 'bg-emerald-500/10',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="page-header flex items-center gap-2">
          <HiOutlineSparkles className="w-7 h-7 text-primary-400" />
          Dashboard
        </h1>
        <p className="page-subtitle">Welcome back, {user?.name}. Here's your intelligence overview.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {statCards.map((stat, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`} style={{ color: 'inherit' }} />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Chats */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineChatBubbleLeftRight className="w-5 h-5 text-primary-400" />
            Recent Queries
          </h2>
          {recentChats.length > 0 ? (
            <div className="space-y-3">
              {recentChats.map((chat, i) => (
                <div key={i} className="p-4 bg-dark-850 rounded-xl border border-dark-800">
                  <p className="text-sm text-gray-300 font-medium truncate">{chat.question}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{chat.answer}</p>
                  <p className="text-[10px] text-gray-600 mt-2">
                    {new Date(chat.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <HiOutlineChatBubbleLeftRight className="w-10 h-10 text-gray-700 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No queries yet. Start asking questions!</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineSparkles className="w-5 h-5 text-purple-400" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <a href="/documents" className="flex items-center gap-4 p-4 bg-dark-850 rounded-xl border border-dark-800 hover:border-primary-500/30 transition-all duration-200 group">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <HiOutlineDocumentText className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">Upload Documents</p>
                <p className="text-xs text-gray-500">Add files to your knowledge base</p>
              </div>
            </a>
            <a href="/chat" className="flex items-center gap-4 p-4 bg-dark-850 rounded-xl border border-dark-800 hover:border-primary-500/30 transition-all duration-200 group">
              <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                <HiOutlineChatBubbleLeftRight className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">Ask AI Assistant</p>
                <p className="text-xs text-gray-500">Query your organization's knowledge</p>
              </div>
            </a>
            <a href="/meetings" className="flex items-center gap-4 p-4 bg-dark-850 rounded-xl border border-dark-800 hover:border-primary-500/30 transition-all duration-200 group">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <HiOutlineMicrophone className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">Summarize Meeting</p>
                <p className="text-xs text-gray-500">Upload audio for AI transcription</p>
              </div>
            </a>
            <a href="/expertise" className="flex items-center gap-4 p-4 bg-dark-850 rounded-xl border border-dark-800 hover:border-primary-500/30 transition-all duration-200 group">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <HiOutlineUserGroup className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">Find Experts</p>
                <p className="text-xs text-gray-500">Discover who knows what</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
