-- House Pour: Alternate Specs Support + Expanded Global Cocktail Tag Hierarchy

alter table public.recipes
  add column if not exists variant_group text null,
  add column if not exists variant_label text null;

create index if not exists recipes_variant_group_idx
  on public.recipes (variant_group)
  where variant_group is not null;

-- Add new hierarchical global ingredient tags
insert into public.tags (id, user_id, name, slug, parent_id, category_group) values
-- Spirits
('10000000-0000-4000-8000-000000000064', null, 'Peach Brandy', 'peach-brandy', '10000000-0000-4000-8000-000000000060', 'spirits'),
('10000000-0000-4000-8000-000000000070', null, 'Aquavit', 'aquavit', '10000000-0000-4000-8000-000000000001', 'spirits'),

-- Fortified Wine & Sherry sub-types
('10000000-0000-4000-8000-000000000111', null, 'Dry Sherry', 'dry-sherry', '10000000-0000-4000-8000-000000000106', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000112', null, 'Amontillado Sherry', 'amontillado-sherry', '10000000-0000-4000-8000-000000000106', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000113', null, 'Oloroso Sherry', 'oloroso-sherry', '10000000-0000-4000-8000-000000000106', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000114', null, 'Dry Red Wine', 'dry-red-wine', '10000000-0000-4000-8000-000000000100', 'liqueurs_amari_vermouths'),

-- Amari & Liqueurs
('10000000-0000-4000-8000-000000000128', null, 'Averna', 'averna', '10000000-0000-4000-8000-000000000121', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000129', null, 'Gentian Liqueur (Suze)', 'gentian-liqueur', '10000000-0000-4000-8000-000000000121', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000144', null, 'Absinthe', 'absinthe', '10000000-0000-4000-8000-000000000140', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000156', null, 'Falernum', 'falernum', '10000000-0000-4000-8000-000000000120', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000157', null, 'Crème de Violette', 'creme-de-violette', '10000000-0000-4000-8000-000000000120', 'liqueurs_amari_vermouths'),
('10000000-0000-4000-8000-000000000158', null, 'Crème de Mûre', 'creme-de-mure', '10000000-0000-4000-8000-000000000120', 'liqueurs_amari_vermouths'),

-- Bitters
('10000000-0000-4000-8000-000000000207', null, 'Peach Bitters', 'peach-bitters', '10000000-0000-4000-8000-000000000200', 'bitters'),

-- Syrups
('10000000-0000-4000-8000-000000000309', null, 'Agave Syrup', 'agave-syrup', '10000000-0000-4000-8000-000000000300', 'syrups'),
('10000000-0000-4000-8000-000000000310', null, 'Ginger Syrup', 'ginger-syrup', '10000000-0000-4000-8000-000000000300', 'syrups'),
('10000000-0000-4000-8000-000000000311', null, 'Raspberry Syrup', 'raspberry-syrup', '10000000-0000-4000-8000-000000000300', 'syrups'),
('10000000-0000-4000-8000-000000000312', null, 'Cream of Coconut', 'cream-of-coconut', '10000000-0000-4000-8000-000000000300', 'syrups'),

-- Fresh & Eggs/Dairy & Garnishes
('10000000-0000-4000-8000-000000000423', null, 'Whole Egg', 'whole-egg', '10000000-0000-4000-8000-000000000420', 'fresh_prep'),
('10000000-0000-4000-8000-000000000424', null, 'Whole Milk', 'whole-milk', '10000000-0000-4000-8000-000000000420', 'fresh_prep'),
('10000000-0000-4000-8000-000000000447', null, 'Fresh Nutmeg', 'nutmeg', '10000000-0000-4000-8000-000000000440', 'fresh_prep'),
('10000000-0000-4000-8000-000000000448', null, 'Cocktail Olive', 'cocktail-olive', '10000000-0000-4000-8000-000000000440', 'fresh_prep'),
('10000000-0000-4000-8000-000000000449', null, 'Fresh Berries', 'fresh-berries', '10000000-0000-4000-8000-000000000440', 'fresh_prep'),

-- Sparkling Wine & Tea Mixers
('10000000-0000-4000-8000-000000000506', null, 'Sparkling Wine', 'sparkling-wine', '10000000-0000-4000-8000-000000000500', 'pantry_mixers'),
('10000000-0000-4000-8000-000000000507', null, 'Champagne', 'champagne', '10000000-0000-4000-8000-000000000506', 'pantry_mixers'),
('10000000-0000-4000-8000-000000000508', null, 'Cold Black Tea', 'black-tea', '10000000-0000-4000-8000-000000000500', 'pantry_mixers')
on conflict (id) do nothing;

-- Nest Prosecco under Sparkling Wine so Prosecco satisfies general Sparkling Wine calls!
update public.tags
set parent_id = '10000000-0000-4000-8000-000000000506'
where id = '10000000-0000-4000-8000-000000000504';

-- Tag existing seeded recipes with their variant_group & variant_label where alternate specs exist
update public.recipes set variant_group = 'negroni', variant_label = 'Kingston (Jamaican Rum)'
  where id = '20000000-0000-4000-8000-000000000001';
update public.recipes set variant_group = 'daiquiri', variant_label = 'Classic 2 : ¾ : ¾'
  where id = '20000000-0000-4000-8000-000000000002';
update public.recipes set variant_group = 'old-fashioned', variant_label = 'Classic Stirred'
  where id = '20000000-0000-4000-8000-000000000003';
update public.recipes set variant_group = 'old-fashioned', variant_label = 'Brown Butter Fat-Washed'
  where id = '20000000-0000-4000-8000-000000000004';
update public.recipes set variant_group = 'negroni', variant_label = 'Classic 1 : 1 : 1'
  where id = '20000000-0000-4000-8000-000000000006';
update public.recipes set variant_group = 'whiskey-sour', variant_label = 'Classic Sour'
  where id = '20000000-0000-4000-8000-000000000009';
