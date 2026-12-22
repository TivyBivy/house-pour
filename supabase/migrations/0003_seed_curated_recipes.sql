-- House Pour: Seed 12 Curated House Classic Recipes
-- Deterministic UUIDs (20000000-0000-4000-8000-0000000000XX)

insert into public.recipes (
  id, author_id, forked_from_id, name, style_tags, glassware, ice, instructions, creator_note, is_public, is_curated, is_favorite_default
) values
(
  '20000000-0000-4000-8000-000000000001', null, null,
  'Kingston Negroni',
  array['Boozy', 'Bitter'],
  'Double Rocks', 'Large Clear Cube',
  'Combine Jamaican rum, Campari, and sweet vermouth in a mixing glass with plenty of ice. Stir steadily for 25–30 seconds until silky and well-chilled. Strain over a large clear cube and express an orange peel over the surface.',
  'Joaquín Simó''s funk-forward classic. High-ester overproof Jamaican rum stands toe-to-toe with Campari and rich vermouth.',
  true, true, true
),
(
  '20000000-0000-4000-8000-000000000002', null, null,
  'Daiquiri',
  array['Sour', 'Refreshing'],
  'Chilled Coupe', 'None (Up)',
  'Add rum, fresh lime juice, and simple syrup to a shaking tin with ice. Shake hard for 12–15 seconds until the tin is frosty. Double-strain into a chilled coupe.',
  'Calls broadly for Rum—try a crisp white or lightly aged blend like Probitas, or split with a funky Jamaican bottle.',
  true, true, true
),
(
  '20000000-0000-4000-8000-000000000003', null, null,
  'Old Fashioned',
  array['Boozy'],
  'Double Rocks', 'Large Clear Cube',
  'Add syrup and bitters to a mixing glass or directly in a rocks glass, add whiskey and ice, and stir until chilled and properly diluted (about 20–25 seconds). Express an orange peel over the drink.',
  'Demerara syrup adds dark caramel depth; rich simple syrup works seamlessly as a substitute.',
  true, true, true
),
(
  '20000000-0000-4000-8000-000000000004', null, null,
  'Brown Butter Old Fashioned',
  array['Boozy', 'Dessert'],
  'Double Rocks', 'Large Clear Cube',
  'Stir brown butter-washed bourbon, maple or demerara syrup, and aromatic + walnut bitters over ice for 25 seconds. Strain over a large clear cube and garnish with expressed orange oil.',
  'Requires a house brown butter-washed bourbon infusion for toasted hazelnut richness and velvety mouthfeel.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000005', null, null,
  'Boulevardier',
  array['Boozy', 'Bitter'],
  'Double Rocks', 'Large Clear Cube',
  'Stir whiskey, sweet vermouth, and Campari over ice for 25–30 seconds until cold and cohesive. Strain over a large cube and express an orange twist.',
  'A slightly spirit-forward 1.5 : 1 : 1 ratio keeps bourbon or rye in the driver''s seat.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000006', null, null,
  'Negroni',
  array['Boozy', 'Bitter'],
  'Rocks Glass', 'Large Clear Cube',
  'Stir equal parts gin, Campari, and sweet vermouth over ice for 20–25 seconds. Strain over a large rock and express a wide swath of orange peel.',
  'Equal parts, timeless balance. London Dry shines with crisp juniper against Campari''s bitterness.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000007', null, null,
  'Martinez',
  array['Boozy'],
  'Nick & Nora', 'None (Up)',
  'Stir gin, sweet vermouth, maraschino liqueur, and orange bitters over ice for 25–30 seconds. Strain into a chilled Nick & Nora and express a lemon twist.',
  'The bridge between the Manhattan and Martini. Old Tom gin is traditional, though any botanical gin works beautifully.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000008', null, null,
  'Paper Plane',
  array['Sour', 'Bitter', 'Refreshing'],
  'Chilled Coupe', 'None (Up)',
  'Combine equal parts bourbon, Aperol, Amaro Nonino, and fresh lemon juice in a shaker with ice. Shake briskly for 12–15 seconds and double-strain into a chilled coupe.',
  'Sam Ross''s modern classic—bright, bittersweet, and effortless to memorize.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000009', null, null,
  'Whiskey Sour',
  array['Sour', 'Refreshing'],
  'Chilled Coupe', 'None (Up)',
  'Combine bourbon, fresh lemon juice, simple syrup, and optional egg white. Dry shake without ice for 10 seconds to emulsify, then add ice and shake hard for 12 seconds. Double-strain and dot aromatic bitters on the foam.',
  'Skip the egg white for a brisker sour on rocks, or keep it for a plush velvet cap.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000010', null, null,
  'Aperol Spritz',
  array['Light', 'Refreshing', 'Highball', 'Bitter'],
  'Wine Glass', 'Standard Cubes',
  'Fill a large wine glass with plenty of ice. Pour Prosecco first, followed by Aperol, and finish with a splash of club soda. Give one gentle lift with a barspoon and garnish with an orange slice or twist.',
  '3-2-1 Venetian ratio. Low-ABV and aperitivo-ready.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000011', null, null,
  'Hot Toddy',
  array['Hot', 'Light'],
  'Pre-Warmed Mug', 'None (Hot)',
  'Warm a heatproof mug with hot water, then discard. Add whiskey, honey syrup, and fresh lemon juice, top with hot water, and stir gently. Garnish with a lemon twist and optional cinnamon stick.',
  'Works equally well with bourbon, rye, blended Scotch, or Irish whiskey.',
  true, true, false
),
(
  '20000000-0000-4000-8000-000000000012', null, null,
  'Espresso Martini',
  array['Dessert', 'Boozy'],
  'Chilled Coupe', 'None (Up)',
  'Add vodka, coffee liqueur, freshly pulled (slightly cooled) espresso, and rich simple syrup to a tin with ice. Shake vigorously for 15 seconds to build a dense crema. Double-strain into a chilled coupe and float 3 coffee beans.',
  'Fresh espresso with crema is the secret to the glossy foam cap.',
  true, true, false
)
on conflict (id) do nothing;

-- Ingredients for the 12 curated recipes
insert into public.recipe_ingredients (
  id, recipe_id, amount, unit, tag_id, exact_item_name, is_exact_required, substitute_tag_ids, is_optional_garnish, sort_order
) values
-- 1. Kingston Negroni
('30000000-0000-4000-8000-000000000101', '20000000-0000-4000-8000-000000000001', 1.0, 'oz', '10000000-0000-4000-8000-000000000014', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000102', '20000000-0000-4000-8000-000000000001', 1.0, 'oz', '10000000-0000-4000-8000-000000000122', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000103', '20000000-0000-4000-8000-000000000001', 1.0, 'oz', '10000000-0000-4000-8000-000000000102', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000104', '20000000-0000-4000-8000-000000000001', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 3),

-- 2. Daiquiri (Broad "Rum" call!)
('30000000-0000-4000-8000-000000000201', '20000000-0000-4000-8000-000000000002', 2.0, 'oz', '10000000-0000-4000-8000-000000000010', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000202', '20000000-0000-4000-8000-000000000002', 0.75, 'oz', '10000000-0000-4000-8000-000000000403', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000203', '20000000-0000-4000-8000-000000000002', 0.75, 'oz', '10000000-0000-4000-8000-000000000301', null, false, array['10000000-0000-4000-8000-000000000302'::uuid, '10000000-0000-4000-8000-000000000303'::uuid], false, 2),
('30000000-0000-4000-8000-000000000204', '20000000-0000-4000-8000-000000000002', null, 'garnish', '10000000-0000-4000-8000-000000000443', null, false, '{}', true, 3),

-- 3. Old Fashioned (Whiskey + Demerara w/ Rich Simple sub + Aromatic Bitters)
('30000000-0000-4000-8000-000000000301', '20000000-0000-4000-8000-000000000003', 2.0, 'oz', '10000000-0000-4000-8000-000000000020', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000302', '20000000-0000-4000-8000-000000000003', 0.25, 'oz', '10000000-0000-4000-8000-000000000303', null, false, array['10000000-0000-4000-8000-000000000302'::uuid, '10000000-0000-4000-8000-000000000301'::uuid], false, 1),
('30000000-0000-4000-8000-000000000303', '20000000-0000-4000-8000-000000000003', 2, 'dashes', '10000000-0000-4000-8000-000000000201', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000304', '20000000-0000-4000-8000-000000000003', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 3),

-- 4. Brown Butter Old Fashioned (Exact infusion required!)
('30000000-0000-4000-8000-000000000401', '20000000-0000-4000-8000-000000000004', 2.0, 'oz', '10000000-0000-4000-8000-000000000601', 'Brown Butter-Washed Bourbon', true, '{}', false, 0),
('30000000-0000-4000-8000-000000000402', '20000000-0000-4000-8000-000000000004', 0.25, 'oz', '10000000-0000-4000-8000-000000000303', null, false, array['10000000-0000-4000-8000-000000000305'::uuid, '10000000-0000-4000-8000-000000000302'::uuid], false, 1),
('30000000-0000-4000-8000-000000000403', '20000000-0000-4000-8000-000000000004', 2, 'dashes', '10000000-0000-4000-8000-000000000201', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000404', '20000000-0000-4000-8000-000000000004', 1, 'dash', '10000000-0000-4000-8000-000000000206', null, false, '{}', true, 3),
('30000000-0000-4000-8000-000000000405', '20000000-0000-4000-8000-000000000004', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 4),

-- 5. Boulevardier
('30000000-0000-4000-8000-000000000501', '20000000-0000-4000-8000-000000000005', 1.5, 'oz', '10000000-0000-4000-8000-000000000021', null, false, array['10000000-0000-4000-8000-000000000023'::uuid], false, 0),
('30000000-0000-4000-8000-000000000502', '20000000-0000-4000-8000-000000000005', 1.0, 'oz', '10000000-0000-4000-8000-000000000102', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000503', '20000000-0000-4000-8000-000000000005', 1.0, 'oz', '10000000-0000-4000-8000-000000000122', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000504', '20000000-0000-4000-8000-000000000005', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 3),

-- 6. Negroni
('30000000-0000-4000-8000-000000000601', '20000000-0000-4000-8000-000000000006', 1.0, 'oz', '10000000-0000-4000-8000-000000000040', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000602', '20000000-0000-4000-8000-000000000006', 1.0, 'oz', '10000000-0000-4000-8000-000000000122', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000603', '20000000-0000-4000-8000-000000000006', 1.0, 'oz', '10000000-0000-4000-8000-000000000102', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000604', '20000000-0000-4000-8000-000000000006', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 3),

-- 7. Martinez
('30000000-0000-4000-8000-000000000701', '20000000-0000-4000-8000-000000000007', 1.5, 'oz', '10000000-0000-4000-8000-000000000040', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000702', '20000000-0000-4000-8000-000000000007', 1.5, 'oz', '10000000-0000-4000-8000-000000000102', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000703', '20000000-0000-4000-8000-000000000007', 0.25, 'oz', '10000000-0000-4000-8000-000000000155', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000704', '20000000-0000-4000-8000-000000000007', 2, 'dashes', '10000000-0000-4000-8000-000000000202', null, false, '{}', false, 3),
('30000000-0000-4000-8000-000000000705', '20000000-0000-4000-8000-000000000007', null, 'garnish', '10000000-0000-4000-8000-000000000441', null, false, '{}', true, 4),

-- 8. Paper Plane
('30000000-0000-4000-8000-000000000801', '20000000-0000-4000-8000-000000000008', 0.75, 'oz', '10000000-0000-4000-8000-000000000021', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000000802', '20000000-0000-4000-8000-000000000008', 0.75, 'oz', '10000000-0000-4000-8000-000000000123', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000803', '20000000-0000-4000-8000-000000000008', 0.75, 'oz', '10000000-0000-4000-8000-000000000125', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000000804', '20000000-0000-4000-8000-000000000008', 0.75, 'oz', '10000000-0000-4000-8000-000000000402', null, false, '{}', false, 3),

-- 9. Whiskey Sour
('30000000-0000-4000-8000-000000000901', '20000000-0000-4000-8000-000000000009', 2.0, 'oz', '10000000-0000-4000-8000-000000000021', null, false, array['10000000-0000-4000-8000-000000000023'::uuid], false, 0),
('30000000-0000-4000-8000-000000000902', '20000000-0000-4000-8000-000000000009', 0.75, 'oz', '10000000-0000-4000-8000-000000000402', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000000903', '20000000-0000-4000-8000-000000000009', 0.75, 'oz', '10000000-0000-4000-8000-000000000301', null, false, array['10000000-0000-4000-8000-000000000302'::uuid, '10000000-0000-4000-8000-000000000303'::uuid], false, 2),
('30000000-0000-4000-8000-000000000904', '20000000-0000-4000-8000-000000000009', 0.5, 'oz', '10000000-0000-4000-8000-000000000421', null, false, '{}', true, 3),
('30000000-0000-4000-8000-000000000905', '20000000-0000-4000-8000-000000000009', 2, 'dashes', '10000000-0000-4000-8000-000000000201', null, false, '{}', true, 4),

-- 10. Aperol Spritz
('30000000-0000-4000-8000-000000001001', '20000000-0000-4000-8000-000000000010', 3.0, 'oz', '10000000-0000-4000-8000-000000000504', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000001002', '20000000-0000-4000-8000-000000000010', 2.0, 'oz', '10000000-0000-4000-8000-000000000123', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000001003', '20000000-0000-4000-8000-000000000010', 1.0, 'oz', '10000000-0000-4000-8000-000000000501', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000001004', '20000000-0000-4000-8000-000000000010', null, 'garnish', '10000000-0000-4000-8000-000000000442', null, false, '{}', true, 3),

-- 11. Hot Toddy
('30000000-0000-4000-8000-000000001101', '20000000-0000-4000-8000-000000000011', 2.0, 'oz', '10000000-0000-4000-8000-000000000020', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000001102', '20000000-0000-4000-8000-000000000011', 0.75, 'oz', '10000000-0000-4000-8000-000000000304', null, false, array['10000000-0000-4000-8000-000000000305'::uuid], false, 1),
('30000000-0000-4000-8000-000000001103', '20000000-0000-4000-8000-000000000011', 0.5, 'oz', '10000000-0000-4000-8000-000000000402', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000001104', '20000000-0000-4000-8000-000000000011', 4.0, 'oz', '10000000-0000-4000-8000-000000000505', null, false, '{}', false, 3),
('30000000-0000-4000-8000-000000001105', '20000000-0000-4000-8000-000000000011', null, 'garnish', '10000000-0000-4000-8000-000000000441', null, false, '{}', true, 4),
('30000000-0000-4000-8000-000000001106', '20000000-0000-4000-8000-000000000011', null, 'garnish', '10000000-0000-4000-8000-000000000445', null, false, '{}', true, 5),

-- 12. Espresso Martini
('30000000-0000-4000-8000-000000001201', '20000000-0000-4000-8000-000000000012', 1.5, 'oz', '10000000-0000-4000-8000-000000000050', null, false, '{}', false, 0),
('30000000-0000-4000-8000-000000001202', '20000000-0000-4000-8000-000000000012', 0.75, 'oz', '10000000-0000-4000-8000-000000000150', null, false, '{}', false, 1),
('30000000-0000-4000-8000-000000001203', '20000000-0000-4000-8000-000000000012', 1.0, 'oz', '10000000-0000-4000-8000-000000000432', null, false, '{}', false, 2),
('30000000-0000-4000-8000-000000001204', '20000000-0000-4000-8000-000000000012', 0.25, 'oz', '10000000-0000-4000-8000-000000000302', null, false, array['10000000-0000-4000-8000-000000000301'::uuid, '10000000-0000-4000-8000-000000000303'::uuid], false, 3),
('30000000-0000-4000-8000-000000001205', '20000000-0000-4000-8000-000000000012', null, 'garnish', '10000000-0000-4000-8000-000000000446', null, false, '{}', true, 4)
on conflict (id) do nothing;
