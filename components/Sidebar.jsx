import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/courses', label: 'Explore Courses', icon: '🧭' },
  { href: '/dashboard#enrolled', label: 'Enrolled Courses', icon: '📚' },
  { href: '/mock-client', label: 'Mock Client', icon: '💼' },
  { href: '/mock-client#activity', label: 'Mock Activity', icon: '🗂️' },
  { href: '/badges', label: 'Badges', icon: '🏅' },
  { href: '/analytics', label: 'Analytics', icon: '📈' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('sidebarCollapsed');
    if (stored === 'true') setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  const isActive = (href) => {
    const base = href.split('#')[0];
    return router.pathname === base;
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen bg-whimshare-surface border-r border-whimshare-border z-50 transition-all duration-200 flex flex-col
          ${collapsed ? 'w-20' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-whimshare-border">
          {!collapsed && (
            <span className="text-lg font-bold text-whimshare-primary truncate">Whimshare</span>
          )}
          <button
            onClick={toggleCollapsed}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-whimshare-dark hover:bg-whimshare-background transition"
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-whimshare-dark hover:bg-whimshare-background transition"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition
                ${isActive(item.href)
                  ? 'bg-whimshare-primary text-white'
                  : 'text-whimshare-dark hover:bg-whimshare-background'}`}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
