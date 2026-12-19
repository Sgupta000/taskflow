import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  CheckSquare,
  FolderKanban,
  Kanban,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { Button, Drawer } from '@/shared/components';
import { appConfig } from '@/shared/config/env';
import { cn } from '@/shared/lib';

interface NavItem {
  readonly label: string;
  readonly to: string;
  readonly icon: typeof LayoutDashboard;
  readonly end?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Board', to: '/board', icon: Kanban },
  { label: 'Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Settings', to: '/settings', icon: Settings },
];

function SidebarNav({ onNavigate }: { readonly onNavigate?: () => void }) {
  return (
    <nav aria-label="Workspace sections" className="flex-1 space-y-1 p-3">
      {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)] dark:bg-[var(--color-brand-500)]/15 dark:text-[var(--color-brand-200)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]',
            )
          }
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-[var(--color-brand-600)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:flex"
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-[var(--color-border)] px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-600)] text-sm font-bold text-white shadow-xs">
            TF
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">{appConfig.appName}</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">v{appConfig.appVersion}</p>
          </div>
        </div>

        <SidebarNav />

        <div className="border-t border-[var(--color-border)] p-4 text-xs text-[var(--color-text-muted)]">
          Storage: <span className="font-medium capitalize">{appConfig.storageDriver}</span>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      <Drawer
        isOpen={isMobileNavOpen}
        onClose={() => {
          setIsMobileNavOpen(false);
        }}
        title={appConfig.appName}
        side="left"
        size="sm"
      >
        <SidebarNav
          onNavigate={() => {
            setIsMobileNavOpen(false);
          }}
        />
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation menu"
              onClick={() => {
                setIsMobileNavOpen(true);
              }}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <h1 className="text-sm font-semibold text-[var(--color-text-primary)]">
              {appConfig.appName} Workspace
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
