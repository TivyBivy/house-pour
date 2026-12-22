import React, { useState } from 'react';
import {
  Compass,
  Feather,
  Martini,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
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

const NAV_ITEMS: { id: AppTab; label: string; roman: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'make', label: 'Menu', roman: 'I', icon: Martini },
  { id: 'bar', label: 'Cellar', roman: 'II', icon: Wine },
  { id: 'community', label: 'Society', roman: 'III', icon: Compass },
  { id: 'profile', label: 'Ledger', roman: 'IV', icon: User },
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
      {/* Desktop Book-Spine / Vellum Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b-2 border-double px-5 py-6"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="font-display text-3xl font-semibold italic leading-none tracking-tight">
                House Pour
              </div>
              <p className="font-caps mt-2 text-[9px]" style={{ color: 'var(--accent)' }}>
                Est. Home Bar &amp; Folio
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-sm border transition-colors hover:opacity-90"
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

        <nav className="flex-1 space-y-1 p-3.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, roman, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-all"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                {sidebarCollapsed ? (
                  <Icon className="mx-auto h-4 w-4 shrink-0" />
                ) : (
                  <>
                    <span
                      className="font-caps w-5 text-[10px] opacity-75"
                      style={{ color: active ? 'var(--accent-bright)' : 'var(--text-muted)' }}
                    >
                      {roman}.
                    </span>
                    <span className="font-display flex-1 text-left text-lg font-semibold tracking-wide">
                      {label}
                    </span>
                    {id === 'bar' && (
                      <span
                        className="font-measure text-xs italic"
                        style={{ color: 'var(--text-muted)' }}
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

        <div className="space-y-2.5 border-t p-3.5" style={{ borderColor: 'var(--border-strong)' }}>
          <button
            type="button"
            onClick={onOpenExport}
            className="flex w-full items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-xs font-caps transition-colors hover:opacity-95"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
            title="Export Ingredients for AI"
          >
            <Feather className="h-3.5 w-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Export List</span>}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex w-full items-center justify-between rounded-sm border px-3 py-2 text-xs italic transition-colors"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rotate-45"
                  style={{
                    backgroundColor:
                      mode === 'supabase' ? 'var(--status-ready-text)' : 'var(--accent)',
                  }}
                />
                {mode === 'supabase'
                  ? 'Synced Cellar'
                  : isSupabaseConfigured
                    ? 'Preview Book · Sign In'
                    : 'Local Folio'}
              </span>
              {openShoppingCount > 0 && (
                <span className="flex items-center gap-1 not-italic font-measure" style={{ color: 'var(--accent-bright)' }}>
                  <Package className="h-3 w-3" />
                  {openShoppingCount}
                </span>
              )}
            </button>
          )}
        </div>
      </aside>

      {/* Main Scroll Folio Content */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-12">
        <div className="mx-auto w-full max-w-5xl px-4 pt-5 sm:px-6 lg:px-10 lg:pt-8">
          {children}
        </div>
      </main>

      {/* Floating Wax-Seal "+" Add Recipe Button */}
      {showFab && (
        <button
          type="button"
          onClick={onOpenAddRecipe}
          aria-label="Inscribe new recipe"
          className="wax-seal fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full transition-transform active:scale-95 hover:scale-105 lg:bottom-8 lg:right-8"
        >
          <Plus className="h-6 w-6 stroke-[2]" />
        </button>
      )}

      {/* Mobile Bottom 4-Tab Engraved Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-double backdrop-blur-md lg:hidden pb-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 95%, transparent)',
          borderColor: 'var(--border-strong)',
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
                className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 transition-colors"
                style={{
                  color: active ? 'var(--accent-bright)' : 'var(--text-muted)',
                }}
              >
                {active && (
                  <span
                    className="absolute top-0 h-[2px] w-10"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
                <Icon className="h-4 w-4" />
                <span className="font-caps text-[9px] font-semibold">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
