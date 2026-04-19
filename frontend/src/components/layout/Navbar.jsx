import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineArrowRightOnRectangle, HiOutlineBell } from 'react-icons/hi2';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800/50 flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="hidden lg:block">
          <p className="text-xs text-gray-500">
            Welcome back, <span className="text-gray-300 font-medium">{user?.name}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2.5 rounded-xl text-gray-400 hover:text-gray-200 hover:bg-dark-800 transition-all duration-200">
          <HiOutlineBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
        </button>

        <div className="w-px h-8 bg-dark-800" />

        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:block">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
