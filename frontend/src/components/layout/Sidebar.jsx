import { NavLink, useLocation } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineChatBubbleLeftRight,
  HiOutlineMicrophone,
  HiOutlineUserGroup,
  HiOutlineCog6Tooth,
  HiOutlineUsers,
  HiOutlineSparkles,
} from 'react-icons/hi2';
import { useAuth } from '../../contexts/AuthContext';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: HiOutlineHome },
  { name: 'Documents', path: '/documents', icon: HiOutlineDocumentText },
  { name: 'AI Chat', path: '/chat', icon: HiOutlineChatBubbleLeftRight },
  { name: 'Meetings', path: '/meetings', icon: HiOutlineMicrophone },
  { name: 'Expertise', path: '/expertise', icon: HiOutlineUserGroup },
];

const adminNavigation = [
  { name: 'Users', path: '/users', icon: HiOutlineUsers },
  { name: 'Settings', path: '/settings', icon: HiOutlineCog6Tooth },
];

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-dark-950 border-r border-dark-800/50 flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-dark-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <HiOutlineSparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">Company Brain</h1>
            <p className="text-[11px] text-gray-500 font-medium">AI Intelligence</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-4 mb-3">Main</p>
        {navigation.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={isActive ? 'sidebar-link-active' : 'sidebar-link'}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.name}</span>
            </NavLink>
          );
        })}

        {user?.role === 'admin' && (
          <>
            <div className="pt-6 pb-2">
              <p className="text-[10px] uppercase tracking-widest text-gray-600 font-semibold px-4 mb-3">Admin</p>
            </div>
            {adminNavigation.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={isActive ? 'sidebar-link-active' : 'sidebar-link'}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm">{item.name}</span>
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-dark-800/50">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{user?.role || 'employee'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
