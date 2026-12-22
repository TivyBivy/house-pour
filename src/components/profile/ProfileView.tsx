import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Cloud,
  Download,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  Wine,
} from 'lucide-react';
import type { Tag, TagCategoryGroup } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { getTagAncestryPath, wouldCreateTagCycle } from '../../lib/tagHierarchy';
import { parseBackupJson, serializeBackup } from '../../lib/backupCodec';

const CATEGORY_OPTIONS: { value: TagCategoryGroup; label: string }[] = [
  { value: 'spirits', label: 'Base Spirits' },
  { value: 'liqueurs_amari_vermouths', label: 'Liqueurs, Amari & Vermouths' },
  { value: 'bitters', label: 'Bitters' },
  { value: 'syrups', label: 'Syrups' },
  { value: 'fresh_prep', label: 'Fresh & Prep' },
  { value: 'infusions', label: 'Infusions & Fat-Washes' },
  { value: 'pantry_mixers', label: 'Pantry & Mixers' },
];

export function ProfileView() {
  const {
    mode,
    isSupabaseConfigured,
    authUser,
    profile,
    tags,
    tagIndex,
    barItems,
    recipes,
    userRecipeMeta,
    shoppingList,
    canInstallPwa,
    triggerPwaInstall,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    updateProfile,
    createTag,
    updateTag,
    deleteTag,
    loadStarterClassics,
    loadDemoBarPack,
    importBackup,
  } = useAppState();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [displayName, setDisplayName] = useState(profile.display_name);
  const [defaultPrompt, setDefaultPrompt] = useState(profile.default_export_prompt);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [newTagName, setNewTagName] = useState('');
  const [newTagParentId, setNewTagParentId] = useState('');
  const [newTagCategory, setNewTagCategory] = useState<TagCategoryGroup>('spirits');
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [editTagName, setEditTagName] = useState('');
  const [editTagParentId, setEditTagParentId] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStrategy, setImportStrategy] = useState<'merge' | 'replace'>('merge');

  useEffect(() => {
    setDisplayName(profile.display_name);
    setDefaultPrompt(profile.default_export_prompt);
  }, [profile.display_name, profile.default_export_prompt]);

  const sortedFlatTags = useMemo(() => {
    return tags
      .map((tag) => ({
        tag,
        breadcrumb: getTagAncestryPath(tag.id, tagIndex)
          .map((t) => t.name)
          .join(' › '),
      }))
      .sort((a, b) => a.breadcrumb.localeCompare(b.breadcrumb));
  }, [tags, tagIndex]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setAuthBusy(true);
    try {
      if (authMode === 'signin') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password, signupName);
      }
      setPassword('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Authentication failed', 'error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await updateProfile({
        display_name: displayName.trim() || 'Bartender',
        default_export_prompt: defaultPrompt.trim() || profile.default_export_prompt,
      });
      showToast('Preferences saved');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleCreateCustomTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    const parentTag = newTagParentId ? tagIndex.byId.get(newTagParentId) : undefined;
    await createTag({
      name: newTagName.trim(),
      parent_id: newTagParentId || null,
      category_group: parentTag?.category_group ?? newTagCategory,
    });
    setNewTagName('');
    setNewTagParentId('');
  };

  const handleSaveTagEdit = async () => {
    if (!editingTag || !editTagName.trim()) return;
    const proposedParent = editTagParentId || null;
    if (wouldCreateTagCycle(editingTag.id, proposedParent, tagIndex)) {
      showToast('Cannot set a tag under itself or one of its descendants', 'error');
      return;
    }
    const parentTag = proposedParent ? tagIndex.byId.get(proposedParent) : undefined;
    await updateTag({
      id: editingTag.id,
      name: editTagName.trim(),
      parent_id: proposedParent,
      category_group: parentTag?.category_group ?? editingTag.category_group,
    });
    setEditingTag(null);
  };

  const handleExportJson = () => {
    const json = serializeBackup({
      profile,
      tags,
      barItems,
      recipes,
      userRecipeMeta,
      shoppingList,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `house-pour-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded JSON backup');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const backup = parseBackupJson(text);
      await importBackup(backup, importStrategy);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import backup', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const renderTreeNodes = (parentId: string | null, depth = 0) => {
    const children = tagIndex.childrenById.get(parentId) ?? [];
    if (children.length === 0) return null;

    return (
      <div className={depth > 0 ? 'ml-4 border-l pl-3' : ''} style={{ borderColor: 'var(--border-hairline)' }}>
        {children.map((tag) => {
          const grandChildren = tagIndex.childrenById.get(tag.id) ?? [];
          const hasChildren = grandChildren.length > 0;
          const isExpanded = expandedNodes[tag.id] ?? depth === 0;
          const isCustom = tag.user_id !== null;

          return (
            <div key={tag.id} className="py-0.5">
              <div className="flex items-center justify-between gap-2 px-2 py-1 hover:bg-black/5">
                <button
                  type="button"
                  onClick={() =>
                    hasChildren &&
                    setExpandedNodes((prev) => ({ ...prev, [tag.id]: !isExpanded }))
                  }
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-[15px]"
                >
                  {hasChildren ? (
                    isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    )
                  ) : (
                    <span className="inline-block w-3.5 shrink-0 text-center opacity-40">·</span>
                  )}
                  <span
                    className={depth === 0 ? 'font-display text-lg font-semibold italic' : ''}
                    style={{ color: isCustom ? 'var(--accent-bright)' : 'var(--text-primary)' }}
                  >
                    {tag.name}
                  </span>
                  {isCustom && (
                    <span
                      className="font-caps px-1.5 py-0.5 text-[8px]"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-bright)',
                      }}
                    >
                      Custom
                    </span>
                  )}
                </button>

                {isCustom && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTag(tag);
                        setEditTagName(tag.name);
                        setEditTagParentId(tag.parent_id ?? '');
                      }}
                      aria-label={`Edit ${tag.name}`}
                      className="p-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteTag(tag.id)}
                      aria-label={`Delete ${tag.name}`}
                      className="p-1"
                      style={{ color: 'var(--status-danger-text)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {hasChildren && isExpanded && renderTreeNodes(tag.id, depth + 1)}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Bookplate Masthead */}
      <header className="text-center space-y-2 pt-1 pb-2">
        <div className="menu-rule mx-auto max-w-md text-xs">
          <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
            Ex Libris · Keeper’s Ledger
          </span>
        </div>
        <h1
          className="font-display text-4xl sm:text-5xl font-semibold italic tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Profile &amp; Settings
        </h1>
      </header>

      {/* 1. ACCOUNT & CLOUD SYNC */}
      <section className="menu-frame p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Cloud
              className="h-5 w-5 shrink-0"
              style={{
                color: mode === 'supabase' ? 'var(--status-ready-text)' : 'var(--accent)',
              }}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-semibold italic">
                  {authUser ? 'Keeper’s Account' : 'Account & Cloud Sync'}
                </h2>
                {profile.is_admin && (
                  <span
                    className="ink-stamp inline-flex items-center gap-1 border px-2 py-0.5 font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--accent-bright)',
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    House Admin
                  </span>
                )}
              </div>
              <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
                {authUser
                  ? `Signed in as ${authUser.email} · Private cellar synced`
                  : isSupabaseConfigured
                    ? 'Browsing local demo folio. Sign in or create an account to sync your cellar.'
                    : 'Running in local Demo Folio mode.'}
              </p>
            </div>
          </div>

          {authUser && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>

        {isSupabaseConfigured && !authUser && (
          <div className="surface-inset p-4 space-y-3">
            <div className="flex items-center gap-3 border-b pb-2" style={{ borderColor: 'var(--border-hairline)' }}>
              {(
                [
                  { id: 'signin', label: 'Sign In', icon: LogIn },
                  { id: 'signup', label: 'Create Account', icon: UserPlus },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAuthMode(tab.id)}
                  className="inline-flex items-center gap-1.5 pb-1 font-caps text-[10px] font-semibold"
                  style={{
                    color: authMode === tab.id ? 'var(--accent-bright)' : 'var(--text-muted)',
                    borderBottom: authMode === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
                  }}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={(e) => void handleAuthSubmit(e)} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {authMode === 'signup' && (
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="Display name (e.g. Alex)"
                  autoComplete="name"
                  className="sm:col-span-2 rounded-sm border px-3.5 py-2 text-[15px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
                className="rounded-sm border px-3.5 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                className="rounded-sm border px-3.5 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <div className="sm:col-span-2 flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="rounded-sm border px-5 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--accent)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  {authBusy
                    ? 'Please wait…'
                    : authMode === 'signin'
                      ? 'Sign In'
                      : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Continue with Google
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => void loadStarterClassics()}
            className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Starter Classics (12)
          </button>
          <button
            type="button"
            onClick={() => void loadDemoBarPack()}
            className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Wine className="h-3.5 w-3.5" />
            Load Demo Bar Pack
          </button>
        </div>
      </section>

      {/* 2. PAPER STOCK & BAR DEFAULTS */}
      <section className="surface-card p-5 space-y-4">
        <h2 className="font-display text-2xl font-semibold italic">Paper Stock &amp; Defaults</h2>

        <form onSubmit={(e) => void handleSavePrefs(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Bartender Signature (Community Name)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-sm border px-3.5 py-2 text-[16px] italic outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <span className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Default Measure
              </span>
              <div
                className="inline-flex w-full rounded-sm border p-0.5"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {(['oz', 'ml'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => void updateProfile({ default_unit: u })}
                    className="font-caps flex-1 rounded-sm py-2 text-[10px] font-semibold"
                    style={{
                      backgroundColor:
                        profile.default_unit === u ? 'var(--accent-soft)' : 'transparent',
                      color:
                        profile.default_unit === u ? 'var(--accent-bright)' : 'var(--text-muted)',
                    }}
                  >
                    {u === 'oz' ? 'Ounces (oz)' : 'Milliliters (ml)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Paper / Vellum Scroll Edition Toggle */}
          <div>
            <span className="font-caps mb-1.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Menu Paper Edition
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void updateProfile({ theme: 'dark' })}
                className="flex flex-col items-start gap-1 rounded-sm border p-3.5 text-left transition-all"
                style={{
                  backgroundColor:
                    profile.theme === 'dark' ? 'var(--accent-soft)' : 'var(--bg-inset)',
                  borderColor:
                    profile.theme === 'dark' ? 'var(--border-strong)' : 'var(--border-subtle)',
                }}
              >
                <span className="inline-flex items-center gap-1.5 font-caps text-[10px] font-semibold" style={{ color: profile.theme === 'dark' ? 'var(--accent-bright)' : 'var(--text-primary)' }}>
                  <Moon className="h-3.5 w-3.5" />
                  Candlelit Vellum
                </span>
                <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                  Smoked dark parchment &amp; antique brass ink
                </span>
              </button>

              <button
                type="button"
                onClick={() => void updateProfile({ theme: 'light' })}
                className="flex flex-col items-start gap-1 rounded-sm border p-3.5 text-left transition-all"
                style={{
                  backgroundColor:
                    profile.theme === 'light' ? 'var(--accent-soft)' : 'var(--bg-inset)',
                  borderColor:
                    profile.theme === 'light' ? 'var(--border-strong)' : 'var(--border-subtle)',
                }}
              >
                <span className="inline-flex items-center gap-1.5 font-caps text-[10px] font-semibold" style={{ color: profile.theme === 'light' ? 'var(--accent-bright)' : 'var(--text-primary)' }}>
                  <Sun className="h-3.5 w-3.5" />
                  Aged Parchment
                </span>
                <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                  Warm cotton scroll, sepia &amp; oxblood ink
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Default Export Dispatch Opener
            </label>
            <textarea
              rows={2}
              value={defaultPrompt}
              onChange={(e) => setDefaultPrompt(e.target.value)}
              className="w-full rounded-sm border px-3.5 py-2 text-[15px] italic outline-none"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {canInstallPwa ? (
              <button
                type="button"
                onClick={() => void triggerPwaInstall()}
                className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Add to Home Screen
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs italic" style={{ color: 'var(--text-muted)' }}>
                <Smartphone className="h-3.5 w-3.5" />
                Installable via Share → Add to Home Screen
              </span>
            )}

            <button
              type="submit"
              disabled={savingPrefs}
              className="rounded-sm border px-5 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              {savingPrefs ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. CUSTOM TAG HIERARCHY MANAGER */}
      <section className="surface-card p-5 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold italic">Spirit &amp; Ingredient Taxonomy</h2>
          <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
            Broad menu specifications inherit any bottle filed beneath them. Inscribe custom branches below.
          </p>
        </div>

        <form
          onSubmit={(e) => void handleCreateCustomTag(e)}
          className="surface-inset grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-3"
        >
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Custom tag (e.g. Funky Ester Rum)"
            className="rounded-sm border px-3 py-1.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <select
            value={newTagParentId}
            onChange={(e) => setNewTagParentId(e.target.value)}
            className="rounded-sm border px-3 py-1.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="">Parent tag (optional)</option>
            {sortedFlatTags.map((item) => (
              <option key={item.tag.id} value={item.tag.id}>
                {item.breadcrumb}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={newTagCategory}
              disabled={Boolean(newTagParentId)}
              onChange={(e) => setNewTagCategory(e.target.value as TagCategoryGroup)}
              className="flex-1 rounded-sm border px-2.5 py-1.5 text-sm outline-none disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newTagName.trim()}
              className="inline-flex shrink-0 items-center gap-1 rounded-sm border px-3.5 py-1.5 font-caps text-[10px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </form>

        {editingTag && (
          <div
            className="flex flex-wrap items-center gap-2 rounded-sm border p-3"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <input
              type="text"
              value={editTagName}
              onChange={(e) => setEditTagName(e.target.value)}
              className="flex-1 min-w-[160px] rounded-sm border px-2.5 py-1.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <select
              value={editTagParentId}
              onChange={(e) => setEditTagParentId(e.target.value)}
              className="flex-1 min-w-[160px] rounded-sm border px-2.5 py-1.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="">No parent (root)</option>
              {sortedFlatTags
                .filter((i) => i.tag.id !== editingTag.id)
                .map((i) => (
                  <option key={i.tag.id} value={i.tag.id}>
                    {i.breadcrumb}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => void handleSaveTagEdit()}
              className="rounded-sm border px-3 py-1.5 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingTag(null)}
              className="px-2.5 py-1.5 font-caps text-[10px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="surface-inset max-h-80 overflow-y-auto p-3">
          {renderTreeNodes(null, 0)}
        </div>
      </section>

      {/* 4. FULL JSON BACKUP & IMPORT */}
      <section className="surface-card p-5 space-y-3">
        <div>
          <h2 className="font-display text-2xl font-semibold italic">Archive &amp; Restore (JSON)</h2>
          <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
            Save a complete archive of your recipes, cellar bottles, custom tags, and private tasting notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export Archive
          </button>

          <select
            value={importStrategy}
            onChange={(e) => setImportStrategy(e.target.value as 'merge' | 'replace')}
            aria-label="Import merge strategy"
            className="rounded-sm border px-3 py-2 text-sm italic outline-none"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <option value="merge">Import: Merge</option>
            <option value="replace">Import: Replace</option>
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
        </div>
      </section>
    </div>
  );
}
