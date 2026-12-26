import { useState } from 'react';
import type { AppTab, Recipe } from './types/domain';
import { ToastProvider } from './context/ToastContext';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AppShell } from './components/layout/AppShell';
import { CocktailCatalogView } from './components/make/CocktailCatalogView';
import { MyBarView } from './components/bar/MyBarView';
import { PourLogView } from './components/society/PourLogView';
import { ProfileView } from './components/profile/ProfileView';
import { RecipeDetailDrawer } from './components/modals/RecipeDetailDrawer';
import { RecipeFormModal } from './components/modals/RecipeFormModal';
import { ExportIngredientsModal } from './components/modals/ExportIngredientsModal';
import { BarCurtainLoader, InlineShakerLoader } from './components/ui/BarCurtainLoader';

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
    <>
      <BarCurtainLoader loading={loading} />
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddRecipe={openAddRecipe}
        onOpenExport={() => setExportOpen(true)}
      >
        {loading ? (
          <InlineShakerLoader />
        ) : (
        <>
          {activeTab === 'make' && (
            <CocktailCatalogView
              onSelectRecipe={setSelectedRecipeId}
              onOpenExport={() => setExportOpen(true)}
              onGoToBar={() => setActiveTab('bar')}
            />
          )}

          {activeTab === 'bar' && (
            <MyBarView onOpenExport={() => setExportOpen(true)} />
          )}

          {activeTab === 'community' && (
            <PourLogView
              onSelectRecipe={setSelectedRecipeId}
              onGoToMenu={() => setActiveTab('make')}
            />
          )}

          {activeTab === 'profile' && <ProfileView />}
        </>
      )}

      <RecipeDetailDrawer
        recipeId={selectedRecipeId}
        canComposePourNote={activeTab === 'make'}
        onClose={() => setSelectedRecipeId(null)}
        onEditRecipe={openEditRecipe}
        onSelectRecipe={setSelectedRecipeId}
        onOpenInMenu={(id) => {
          setActiveTab('make');
          setSelectedRecipeId(id);
        }}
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
    </>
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
