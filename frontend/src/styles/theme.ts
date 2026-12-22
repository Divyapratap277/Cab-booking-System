// ─── Design Tokens ────────────────────────────────────────────────────────────
// Single source of truth. Import from here — never hardcode values in components.

export const colors = {
  // Base
  black:    '#111111',
  white:    '#ffffff',

  // Grays (used for text, borders, backgrounds)
  gray50:   '#f9fafb',
  gray100:  '#f3f4f6',
  gray200:  '#e5e7eb',
  gray300:  '#d1d5db',
  gray400:  '#9ca3af',
  gray500:  '#6b7280',
  gray600:  '#4b5563',
  gray700:  '#374151',
  gray800:  '#1f2937',
  gray900:  '#111827',

  // Sidebar background (dark charcoal from screenshots)
  sidebar:  '#1a1a1a',
  sidebarHover: '#2a2a2a',
  sidebarActive: '#2d2d2d',

  // Admin sidebar (dark navy-blue from screenshots)
  adminSidebar: '#0f1f3d',
  adminSidebarHover: '#1a3055',
  adminSidebarActive: '#1e3a6e',

  // Accent — emerald green for status indicators
  green:    '#22c55e',
  greenBg:  '#dcfce7',
  greenText:'#15803d',

  // Warning / ongoing
  amber:    '#f59e0b',
  amberBg:  '#fef3c7',
  amberText:'#92400e',

  // Destructive / cancelled
  red:      '#ef4444',
  redBg:    '#fee2e2',
  redText:  '#991b1b',

  // Info / confirmed
  blue:     '#3b82f6',
  blueBg:   '#dbeafe',
  blueText: '#1d4ed8',

  // Primary action button — solid black
  btnPrimary:     '#111111',
  btnPrimaryText: '#ffffff',
  btnPrimaryHover:'#333333',

  // Borders
  border:       '#e5e7eb',
  borderStrong: '#d1d5db',
} as const;

export const radius = {
  sm:   '6px',
  md:   '10px',
  lg:   '14px',
  xl:   '18px',
  full: '9999px',
} as const;

export const shadow = {
  sm:   '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md:   '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)',
  lg:   '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
} as const;

export const font = {
  sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
  sizeXs:   '11px',
  sizeSm:   '13px',
  sizeMd:   '14px',
  sizeLg:   '16px',
  sizeXl:   '18px',
  size2xl:  '22px',
  size3xl:  '28px',
  weightNormal:   '400',
  weightMedium:   '500',
  weightSemibold: '600',
  weightBold:     '700',
} as const;

// Layout constants
export const layout = {
  sidebarWidth: '220px',
  topbarHeight: '60px',
} as const;
