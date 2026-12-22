import { useState } from 'react';
import type { AppTab, Recipe } from './types/domain';
import { ToastProvider } from './context/ToastContext';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AppShell } from './components/layout/AppShell';
import { CocktailCatalogView } from './components/make/CocktailCatalogView';
import { MyBarView } from './components/bar/MyBarView';
import { ProfileView } from './components/profile/ProfileView';
import { RecipeDetailDrawer } from './components/modals/RecipeDetailDrawer';
import { RecipeFormModal } from './components/modals/RecipeFormModal';
import { ExportIngredientsModal } from './components/modals/ExportIngredientsModal';

function HousePourWorkspace() {
  const { loading } = useAppState();
  const [activeTab, setActiveTab] = useState<AppTab>('make');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [recipeFormOpen, setRecipeFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const openAddRecipe = () => {
    setEditingRecipe(null);
    setRecipeFormOpen(true);
  };

  const openEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setRecipeFormOpen(true);
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenAddRecipe={openAddRecipe}
      onOpenExport={() => setExportOpen(true)}
    >
      {loading ? (
        <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-center">
          <div
            className="h-9 w-9 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: 'var(--border-strong)', borderTopColor: 'var(--accent)' }}
          />
          <p className="font-display text-xl" style={{ color: 'var(--text-secondary)' }}>
            Setting the bar…
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'make' && (
            <CocktailCatalogView
              mode="make"
              onSelectRecipe={setSelectedRecipeId}
              onOpenExport={() => setExportOpen(true)}
              onGoToBar={() => setActiveTab('bar')}
            />
          )}

          {activeTab === 'bar' && (
            <MyBarView onOpenExport={() => setExportOpen(true)} />
          )}

          {activeTab === 'community' && (
            <CocktailCatalogView
              mode="community"
              onSelectRecipe={setSelectedRecipeId}
              onOpenExport={() => setExportOpen(true)}
              onGoToBar={() => setActiveTab('bar')}
            />
          )}

          {activeTab === 'profile' && <ProfileView />}
        </>
      )}

      <RecipeDetailDrawer
        recipeId={selectedRecipeId}
        onClose={() => setSelectedRecipeId(null)}
        onEditRecipe={openEditRecipe}
        onSelectRecipe={setSelectedRecipeId}
      />

      <RecipeFormModal
        open={recipeFormOpen}
        editingRecipe={editingRecipe}
        onClose={() => {
          setRecipeFormOpen(false);
          setEditingRecipe(null);
        }}
        onSaved={(id) => setSelectedRecipeId(id)}
      />

      <ExportIngredientsModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
      />
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppStateProvider>
        <HousePourWorkspace />
      </AppStateProvider>
    </ToastProvider>
  );
}
