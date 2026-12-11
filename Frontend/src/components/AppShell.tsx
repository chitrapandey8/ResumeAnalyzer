import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FileText,
  History,
  LogOut,
  PlusCircle,
  User as UserIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <BrandLogo className="h-9 w-9 shadow-sm shadow-indigo-500/20 rounded-xl group-hover:scale-105 transition-transform" />
              <div className="flex flex-col leading-none">
                <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  ResumePulse
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Interview Intelligence
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/dashboard" className={navClass}>
                <History className="h-4 w-4" />
                Workspace
              </NavLink>
              <NavLink to="/analyze" className={navClass}>
                <PlusCircle className="h-4 w-4" />
                New Analysis
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            <Link
              to="/analyze"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <FileText className="h-4 w-4" />
              Analyze Resume
            </Link>

            {user && (
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-2.5 pr-1.5 dark:border-slate-700 dark:bg-slate-800/80">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    <UserIcon className="h-3.5 w-3.5" />
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {user.username}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-rose-600 hover:shadow-xs dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-rose-400 transition-all cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <nav className="flex md:hidden items-center gap-1 border-t border-slate-100 px-4 py-2 bg-white dark:border-slate-800 dark:bg-slate-900">
          <NavLink to="/dashboard" className={navClass}>
            <History className="h-4 w-4" />
            Workspace
          </NavLink>
          <NavLink to="/analyze" className={navClass}>
            <PlusCircle className="h-4 w-4" />
            New Analysis
          </NavLink>
        </nav>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
