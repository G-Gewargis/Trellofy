import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { toggleDarkMode } = useTheme();
    const navigate = useNavigate();

    const navClass = ({ isActive }) =>
        isActive
            ? 'text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer'
            : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors';

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/auth/login');
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    return (
        <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                <Link to="/boards" className="flex items-center gap-2 cursor-pointer group">
                    <span className="text-2xl">📋</span>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">
                        Trellofy
                    </span>
                </Link>
                <div className="flex items-center gap-4 text-sm">
                    <button
                        onClick={toggleDarkMode}
                        className="dark-mode-toggle"
                        aria-label="Toggle dark mode"
                    >
                        <span className="toggle-ball"></span>
                    </button>

                    {user ? (
                        <>
                            <NavLink to="/boards" className={navClass} end>
                                Boards
                            </NavLink>
                            <span className="text-slate-300 dark:text-slate-600">|</span>
                            <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                                <span className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                    {(user.name || user.email)[0].toUpperCase()}
                                </span>
                                <span className="hidden sm:inline">{user.name || user.email}</span>
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/auth/login" className={navClass}>
                                Login
                            </NavLink>
                            <NavLink
                                to="/auth/register"
                                className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-white font-medium transition-colors cursor-pointer"
                            >
                                Sign Up
                            </NavLink>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}
