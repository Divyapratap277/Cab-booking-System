import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

interface NavItem {
  label: string;
  to: string;
}

interface SidebarProps {
  brand: string;
  items: NavItem[];
  variant?: 'dark' | 'admin';
}

export default function Sidebar({ brand, items, variant = 'dark' }: SidebarProps) {
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return (
    <aside className={`sidebar${variant === 'admin' ? ' sidebar-admin' : ''}`}>
      <div className="sidebar-brand">{brand}</div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <span className="dot" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '12px 12px 20px' }}>
        <button
          onClick={clearAuth}
          className="sidebar-link btn-full"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
        >
          <span className="dot" />
          Logout
        </button>
      </div>
    </aside>
  );
}
