import Link from 'next/link';
import { useRouter } from 'next/router';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/crm', label: 'CRM' },
  { href: '/admin/courses', label: 'Courses' },
  { href: '/admin/feedback', label: 'Feedback' },
  { href: '/admin/quotes', label: 'Quotes' },
];

export default function AdminLayout({ children }) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-whimshare-background">
      <header className="bg-whimshare-surface shadow-sm sticky top-0 z-50 border-b border-whimshare-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-2xl font-bold text-whimshare-primary">Admin Console</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-whimshare-primary border-2 border-whimshare-primary rounded-lg hover:bg-whimshare-primary hover:text-white transition font-semibold"
          >
            Logout
          </button>
        </div>
        <nav className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-3 font-semibold text-sm whitespace-nowrap border-b-2 transition ${
                router.pathname === item.href
                  ? 'border-whimshare-primary text-whimshare-primary'
                  : 'border-transparent text-whimshare-muted hover:text-whimshare-dark'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>

      <footer className="border-t border-whimshare-border py-6">
        <p className="text-center text-xs text-whimshare-muted">Created by Kristine Mae Vencio © 2026</p>
      </footer>
    </div>
  );
}
