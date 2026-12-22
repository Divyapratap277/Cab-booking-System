import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface NavItem { label: string; to: string; }

interface AppShellProps {
  brand: string;
  navItems: NavItem[];
  pageTitle: string;
  topbarRight?: ReactNode;
  variant?: 'dark' | 'admin';
  role?: 'RIDER' | 'DRIVER' | 'ADMIN';
  children: ReactNode;
}

export default function AppShell({
  brand,
  navItems,
  pageTitle,
  topbarRight,
  variant = 'dark',
  role,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar brand={brand} items={navItems} variant={variant} />
      <div className="main-content">
        <Topbar title={pageTitle} right={topbarRight} role={role} />
        <main className="page-body">{children}</main>
      </div>
    </div>
  );
}
