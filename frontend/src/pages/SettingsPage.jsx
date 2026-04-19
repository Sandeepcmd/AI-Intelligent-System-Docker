import { HiOutlineCog6Tooth } from 'react-icons/hi2';
import { useAuth } from '../contexts/AuthContext';

const SettingsPage = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="page-header flex items-center gap-2">
        <HiOutlineCog6Tooth className="w-7 h-7 text-gray-400" />
        Organization Settings
      </h1>
      <p className="page-subtitle">Manage your organization configuration</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Your Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Name</label>
              <div className="input-field text-gray-300">{user?.name}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <div className="input-field text-gray-300">{user?.email}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Role</label>
              <div className="input-field">
                <span className={`text-xs px-2 py-0.5 rounded-md ${
                  user?.role === 'admin'
                    ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                    : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                }`}>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Integrations</h2>
          <div className="space-y-3">
            {[
              { name: 'Slack Bot', desc: 'Workspace connection', status: 'Configure', color: 'amber' },
              { name: 'OpenAI', desc: 'GPT-4o & Embeddings', status: 'Connected', color: 'emerald' },
              { name: 'Pinecone', desc: 'Vector database', status: 'Connected', color: 'emerald' },
              { name: 'AWS S3', desc: 'File storage', status: 'Connected', color: 'emerald' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-dark-850 rounded-xl border border-dark-800">
                <div>
                  <p className="text-sm font-medium text-gray-200">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 bg-${item.color}-500/10 text-${item.color}-400 rounded-lg border border-${item.color}-500/20`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
