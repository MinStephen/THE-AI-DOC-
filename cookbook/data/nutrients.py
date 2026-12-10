"""Per-100 g composition used to estimate nutrition per serving.

Values are rounded figures from standard food-composition tables (USDA FoodData Central
SR Legacy for most foods; FAO/INFOODS West African Food Composition Table for egusi,
ogbono, iru/dawadawa, ogi, garri, yam flour, baobab leaf and tiger nut).  Edible portion,
raw unless stated.  Columns: kcal, protein g, carbohydrate g (total), fat g, fibre g.
Herbs, spices, salt and water are counted as zero.
"""

N = {
    # ---- grains, flours, starches
    'oats':          (379, 13.2, 67.7, 6.5, 10.1),
    'ww_flour':      (340, 13.2, 72.0, 2.5, 10.7),
    'flour':         (364, 10.3, 76.3, 1.0, 2.7),
    'ww_pasta':      (348, 14.6, 75.0, 1.4, 9.2),
    'egg_noodles':   (384, 14.2, 71.3, 4.4, 3.3),
    'rice':          (370, 7.5, 80.9, 1.0, 1.8),     # parboiled long-grain, raw
    'brown_rice':    (370, 7.9, 77.2, 2.9, 3.5),
    'ofada':         (362, 7.6, 77.0, 2.6, 3.2),     # unpolished local rice
    'millet':        (378, 11.0, 72.8, 4.2, 8.5),
    'ogi':           (180, 4.2, 38.0, 1.6, 1.5),     # wet fermented millet/sorghum paste
    'garri':         (360, 1.2, 87.0, 0.5, 2.0),
    'yam_flour':     (330, 3.4, 78.0, 0.4, 3.5),
    'plantain_flour':(340, 3.0, 82.0, 0.6, 6.0),
    'bread_ww':      (252, 12.5, 43.0, 3.5, 6.0),
    'breadcrumbs':   (395, 13.4, 72.0, 5.3, 4.5),
    'yeast':         (325, 40.4, 41.2, 7.6, 26.9),
    'cornmeal':      (362, 8.1, 76.9, 3.6, 7.3),
    # ---- pulses, nuts, seeds
    'lentils_red':   (358, 23.9, 63.1, 2.2, 10.8),
    'lentils':       (352, 24.6, 63.4, 1.1, 10.7),
    'beans_dry':     (336, 23.5, 60.0, 1.3, 10.6),   # cowpea / black-eyed / brown / honey beans
    'kidney_dry':    (337, 22.5, 61.3, 1.1, 15.2),
    'kidney_cooked': (127, 8.7, 22.8, 0.5, 6.4),
    'navy_dry':      (337, 22.3, 60.8, 1.5, 15.3),
    'peanuts':       (567, 25.8, 16.1, 49.2, 8.5),
    'peanut_butter': (588, 25.1, 20.0, 50.0, 6.0),
    'egusi':         (557, 28.3, 15.3, 47.4, 3.0),
    'ogbono':        (650, 8.5, 18.0, 60.0, 8.0),
    'iru':           (260, 21.0, 10.0, 15.0, 5.0),   # fermented locust bean (wet)
    'tigernut':      (409, 6.1, 46.0, 24.0, 33.0),
    'seeds':         (584, 20.8, 20.0, 51.5, 8.6),   # sunflower / pumpkin seeds
    'chia':          (486, 16.5, 42.1, 30.7, 34.4),
    'coconut':       (354, 3.3, 15.2, 33.5, 9.0),    # fresh flesh
    'coconut_milk':  (197, 2.0, 2.8, 21.3, 0.0),
    'baobab_leaf':   (280, 12.0, 55.0, 4.5, 18.0),   # dried leaf powder (kuka)
    # ---- vegetables & fruit
    'spinach':       (23, 2.9, 3.6, 0.4, 2.2),
    'greens':        (40, 3.5, 6.5, 0.8, 2.9),       # ugu, amaranth, bitter leaf
    'waterleaf':     (25, 2.4, 4.0, 0.4, 1.5),
    'ewedu':         (34, 4.7, 5.8, 0.3, 2.0),
    'tomato':        (18, 0.9, 3.9, 0.2, 1.2),
    'tomato_can':    (32, 1.6, 7.3, 0.3, 1.9),
    'tomato_paste':  (82, 4.3, 18.9, 0.5, 4.1),
    'onion':         (40, 1.1, 9.3, 0.1, 1.7),
    'garlic':        (149, 6.4, 33.1, 0.5, 2.1),
    'ginger':        (80, 1.8, 17.8, 0.8, 2.0),
    'bell_pepper':   (31, 1.0, 6.0, 0.3, 2.1),      # also tatashe
    'hot_pepper':    (40, 1.9, 8.8, 0.4, 1.5),      # scotch bonnet / ata rodo / atarugu
    'dried_pepper':  (318, 12.0, 56.6, 17.3, 27.2),
    'carrot':        (41, 0.9, 9.6, 0.2, 2.8),
    'celery':        (16, 0.7, 3.0, 0.2, 1.6),
    'potato':        (77, 2.0, 17.5, 0.1, 2.2),
    'sweet_potato':  (86, 1.6, 20.1, 0.1, 3.0),
    'pumpkin':       (45, 1.0, 11.7, 0.1, 2.0),      # butternut
    'cabbage':       (25, 1.3, 5.8, 0.1, 2.5),
    'lettuce':       (17, 1.2, 3.3, 0.3, 2.1),
    'cucumber':      (15, 0.7, 3.6, 0.1, 0.5),
    'zucchini':      (17, 1.2, 3.1, 0.3, 1.0),
    'green_beans':   (31, 1.8, 7.0, 0.2, 2.7),
    'peas':          (81, 5.4, 14.5, 0.4, 5.1),
    'mushroom':      (22, 3.1, 3.3, 0.3, 1.0),
    'okra':          (33, 1.9, 7.5, 0.2, 3.2),
    'garden_egg':    (25, 1.0, 5.9, 0.2, 3.0),
    'yam':           (118, 1.5, 27.9, 0.2, 4.1),
    'plantain':      (122, 1.3, 31.9, 0.4, 2.3),
    'banana':        (89, 1.1, 22.8, 0.3, 2.6),
    'avocado':       (160, 2.0, 8.5, 14.7, 6.7),
    'lemon':         (22, 0.4, 6.9, 0.2, 0.3),       # juice
    'pineapple':     (50, 0.5, 13.1, 0.1, 1.4),
    'raisins':       (299, 3.1, 79.2, 0.5, 3.7),
    'dates':         (282, 2.5, 75.0, 0.4, 8.0),
    'palm_fruit':    (300, 1.5, 5.0, 31.0, 3.0),    # palm-nut cream / banga concentrate
    'herbs':         (0, 0, 0, 0, 0),
    # ---- animal foods
    'egg':           (143, 12.6, 0.7, 9.5, 0.0),
    'milk':          (61, 3.2, 4.8, 3.3, 0.0),
    'yogurt':        (61, 3.5, 4.7, 3.3, 0.0),
    'cheddar':       (403, 24.9, 1.3, 33.1, 0.0),
    'mozzarella':    (254, 24.3, 2.8, 15.9, 0.0),
    'parmesan':      (392, 35.8, 3.2, 25.8, 0.0),
    'feta':          (264, 14.2, 4.1, 21.3, 0.0),
    'butter':        (717, 0.9, 0.1, 81.1, 0.0),
    'chicken':       (187, 18.2, 0.0, 12.1, 0.0),   # leg/thigh with skin, raw edible portion
    'chicken_lean':  (120, 22.5, 0.0, 2.6, 0.0),
    'beef_lean':     (150, 21.0, 0.0, 7.0, 0.0),    # stewing/lean cuts
    'beef_mince':    (176, 20.0, 0.0, 10.0, 0.0),   # 90 % lean
    'goat':          (109, 20.6, 0.0, 2.3, 0.0),
    'white_fish':    (96, 20.1, 0.0, 1.7, 0.0),
    'mackerel':      (205, 18.6, 0.0, 13.9, 0.0),
    'catfish':       (95, 16.4, 0.0, 2.8, 0.0),
    'dried_fish':    (350, 60.0, 0.0, 12.0, 0.0),   # smoked/dried catfish, bonga
    'stockfish':     (290, 62.8, 0.0, 2.4, 0.0),
    'crayfish':      (330, 62.0, 3.0, 7.0, 0.0),    # dried, ground
    'periwinkle':    (80, 15.0, 2.0, 1.2, 0.0),
    'sardines':      (208, 24.6, 0.0, 11.5, 0.0),
    # ---- fats, sweeteners, condiments
    'olive_oil':     (884, 0, 0, 100, 0),
    'groundnut_oil': (884, 0, 0, 100, 0),
    'palm_oil':      (884, 0, 0, 100, 0),
    'honey':         (304, 0.3, 82.4, 0.0, 0.2),
    'molasses':      (290, 0.0, 74.7, 0.1, 0.0),
    'mustard':       (66, 4.4, 5.8, 3.3, 3.3),
    'vinegar':       (21, 0.0, 0.9, 0.0, 0.0),
    'stock':         (15, 2.0, 1.0, 0.5, 0.0),      # homemade, per 100 ml
    'cocoa':         (228, 19.6, 57.9, 13.7, 37.0),
    'hibiscus':      (49, 0.4, 11.3, 0.6, 0.0),    # dried calyces (most stays in the strainer)
    'spice':         (0, 0, 0, 0, 0),
    'salt':          (0, 0, 0, 0, 0),
    'water':         (0, 0, 0, 0, 0),
}


def per_serving(ingredients, serves):
    """ingredients: iterable of (name, grams, measure, key[, factor]).
    factor (default 1) scales for parts that are discarded (e.g. frying oil absorbed, pulp strained)."""
    tot = [0.0] * 5
    for ing in ingredients:
        g, key = ing[1], ing[3]
        f = ing[4] if len(ing) > 4 else 1.0
        if key not in N:
            raise KeyError(f'no nutrient data for {key!r} ({ing[0]})')
        for i, v in enumerate(N[key]):
            tot[i] += v * g / 100 * f
    k, p, c, fa, fi = (x / serves for x in tot)
    return dict(kcal=round(k / 5) * 5, protein=round(p), carbs=round(c), fat=round(fa), fiber=round(fi, 0))
