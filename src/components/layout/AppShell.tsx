import React, { useState } from 'react';
import {
  Compass,
  Martini,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Sparkles,
  User,
  Wine,
} from 'lucide-react';
import type { AppTab } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenAddRecipe: () => void;
  onOpenExport: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'make', label: 'Make', icon: Martini },
  { id: 'bar', label: 'My Bar', icon: Wine },
  { id: 'community', label: 'Community', icon: Compass },
  { id: 'profile', label: 'Profile', icon: User },
];

export function AppShell({
  activeTab,
  onSelectTab,
  onOpenAddRecipe,
  onOpenExport,
  children,
}: AppShellProps) {
  const { mode, isSupabaseConfigured, barItems, shoppingList } = useAppState();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const inStockCount = barItems.filter((i) => i.in_stock).length;
  const openShoppingCount = shoppingList.filter((i) => !i.checked).length;
  const showFab = activeTab === 'make' || activeTab === 'community';

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-bright)',
                  }}
                >
                  <Martini className="h-4 w-4" />
                </span>
                <span className="font-display text-2xl font-semibold tracking-tight">
                  House Pour
                </span>
              </div>
              <p className="mt-1 text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                Private Bar & Menu
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 text-left">{label}</span>
                    {id === 'bar' && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-measure"
                        style={{
                          backgroundColor: 'var(--bg-inset)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {inStockCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t p-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onOpenExport}
            className="flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors hover:opacity-95"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
            title="Export Ingredients for AI"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Export Ingredients</span>}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[11px] transition-colors"
              style={{
                backgroundColor: 'var(--bg-inset)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor:
                      mode === 'supabase' ? 'var(--status-ready-text)' : 'var(--accent)',
                  }}
                />
                {mode === 'supabase'
                  ? 'Supabase Synced'
                  : isSupabaseConfigured
                    ? 'Demo Bar (Sign In)'
                    : 'Local Demo Mode'}
              </span>
              {openShoppingCount > 0 && (
                <span className="flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                  <Package className="h-3 w-3" />
                  {openShoppingCount}
                </span>
              )}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
          {children}
        </div>
      </main>

      {/* Floating "+" Add Recipe Button on Make & Community */}
      {showFab && (
        <button
          type="button"
          onClick={onOpenAddRecipe}
          aria-label="Add new recipe"
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-transform active:scale-95 hover:scale-105 lg:bottom-8 lg:right-8"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
            boxShadow: 'var(--shadow-floating)',
          }}
        >
          <Plus className="h-6 w-6 stroke-[2.5]" />
        </button>
      )}

      {/* Mobile Bottom 4-Tab Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl lg:hidden pb-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 92%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pt-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className="relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors"
                style={{
                  color: active ? 'var(--accent-bright)' : 'var(--text-muted)',
                }}
              >
                {active && (
                  <span
                    className="absolute top-0 h-0.5 w-8 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
