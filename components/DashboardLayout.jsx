import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Sidebar from './Sidebar';
import { useTheme } from '../contexts/ThemeContext';

export default function DashboardLayout({ user, children }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-whimshare-background">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-whimshare-surface shadow-sm sticky top-0 z-30 border-b border-whimshare-border">
          <div className="px-4 py-4 flex items-center justify-between">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-whimshare-dark hover:bg-whimshare-background transition"
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className="hidden lg:block" />

            <div className="flex items-center gap-3">
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-whimshare-dark hover:bg-whimshare-background transition"
                aria-label="Toggle dark mode"
                title="Toggle dark mode"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <Link
                href="/settings"
                className="flex items-center gap-2 hover:bg-whimshare-background rounded-lg p-1.5 transition"
              >
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt="Profile"
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 bg-whimshare-primary rounded-full flex items-center justify-center text-white font-semibold">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-whimshare-primary border-2 border-whimshare-primary rounded-lg hover:bg-whimshare-primary hover:text-white transition font-semibold text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 max-w-7xl w-full mx-auto">{children}</main>

        <footer className="border-t border-whimshare-border py-6">
          <p className="text-center text-xs text-whimshare-muted">
            <Link href="/feedback" className="hover:text-whimshare-primary hover:underline">Give Feedback</Link>
            {' · '}
            Created by Kristine Mae Vencio © 2026
          </p>
        </footer>
      </div>
    </div>
  );
}
