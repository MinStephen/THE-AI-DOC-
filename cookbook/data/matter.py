"""Front and back matter text for The Non-GMO Master Cookbook.
Strings may contain light inline HTML (<b>, <i>, <br>)."""

TITLE = 'The Non-GMO Master Cookbook'
TAGLINE = 'Two Kitchens. One Table.'
SUBTITLE = 'Western and Nigerian whole-food recipes, step by step, for every table and every budget'
AUTHOR = 'Stephen Wisdom'

SCRIPTURE = [
    ('And God said, Behold, I have given you every herb bearing seed, which is upon the face of all the earth, '
     'and every tree, in the which is the fruit of a tree yielding seed; to you it shall be for meat.', 'Genesis 1:29'),
    ('Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.', '3 John 1:2'),
]

COPYRIGHT = [
    '<b>The Non-GMO Master Cookbook</b><br>Two Kitchens. One Table.',
    'Copyright © 2026 Stephen Wisdom. All rights reserved.',
    'No part of this publication may be reproduced, distributed or transmitted in any form or by any means, including '
    'photocopying, recording or other electronic or mechanical methods, without the prior written permission of the '
    'publisher, except for brief quotations in reviews and other non-commercial uses permitted by copyright law.',
    'First Edition, 2026. Published in Nigeria.',
    '<b>Photographs.</b> Dish photographs are used under Creative Commons licences or are in the public domain; each '
    'photographer and licence is listed under Photo Credits (page {credits}). Photos have been cropped and colour-adjusted.',
    '<b>Illustrations.</b> The step-by-step drawings, icons and patterns were created for this book.',
    '<b>Nutrition.</b> Figures per serving are calculated estimates from USDA FoodData Central and the FAO/INFOODS Food '
    'Composition Table for Western Africa (2019). Real values change with brands, varieties and portion sizes.',
    '<b>Scripture</b> quotations are from the King James Version.',
]

DEDICATION = ('To every mother who fed a family from a small pot and a big heart, and to everyone '
              'learning to cook their way back to health.')

AUTHOR_NOTE = [
    'In <i>Commandments of Health</i> I wrote about the hidden chemical load in our food, about seeds that are '
    'engineered in laboratories and sold back to the farmers who once saved their own, and about the foods God gave us '
    'for our wellbeing. The question I heard most after that book was a simple one: <b>“So what do I cook?”</b>',
    'This book is my answer. It is a kitchen companion, not a rulebook. It brings together two kitchens: the Western '
    'kitchen that many of us eat from in cities around the world, and the Nigerian kitchen of our mothers’ pots. '
    'Both, at their best, are built on whole food. Both have been invaded by stock cubes, refined oils and sweet syrups '
    'made from engineered crops.',
    'Every recipe here had to pass three tests. Can a family on a tight budget afford it? Can a beginner cook it with a '
    'pot, a pan and a knife? And is it made from whole, recognisable ingredients, with nothing engineered and nothing hidden?',
    'You will not find stock cubes, “vegetable oil” of unknown origin or ingredients you cannot pronounce. You will find '
    'beans and yams, oats and lentils, tomatoes and greens, palm oil and groundnuts, and a picture for every step, so that '
    'a child, a beginner or someone who finds reading hard can still follow along.',
    'Health is a stewardship. You do not have to change everything today. Start with one recipe this week, and let your '
    'kitchen become the first place where you keep the commandments of health.',
]

WHY = dict(
    title='Why cook Non-GMO?',
    lead='A genetically modified organism (GMO) is a plant or animal whose DNA has been changed in a laboratory in a way '
         'that does not happen through natural mating or traditional breeding: for example, adding a bacterial gene so a '
         'crop makes its own insecticide (Bt crops), or so it survives being sprayed with a weedkiller (herbicide-tolerant crops).',
    reasons=[
        ('Whole food comes first', 'Most of the world’s GM harvest does not reach your plate as a vegetable. It becomes cheap '
         'processed ingredients: corn syrup, soybean oil, maltodextrin, modified starch and beet sugar. Cooking from whole '
         'foods avoids GM ingredients and ultra-processed food in one move.'),
        ('The spray that comes with the seed', 'Most GM crops are engineered to tolerate herbicides, above all glyphosate. In 2015 '
         'the WHO’s cancer agency (IARC) classed glyphosate as “probably carcinogenic to humans”; the US EPA and the EU’s food '
         'safety authority disagree. Less sprayed food is a reasonable choice while experts argue.'),
        ('Seed in the farmer’s hand', 'Traditional varieties can be saved and replanted every season. Patented seed usually has to be '
         'bought again. Buying traditional beans, maize and rice keeps local varieties alive and money with local farmers.'),
        ('Your right to know', 'Food sold in open markets carries no label at all, and many imported products are labelled loosely. '
         'Knowing what you eat starts with buying whole food and knowing where it came from.'),
    ],
    balance='The World Health Organization says GM foods now on the international market have passed safety assessments. '
            'This book’s case rests on whole food, farming practice, seed freedom and the right to choose: '
            'reasons that hold whatever side of that debate you are on.',
)

HIGH_RISK = [  # Non-GMO Project high-risk list
    ('corn', 'Maize (corn)', 'corn syrup, corn starch, maltodextrin, dextrose'),
    ('soy', 'Soybeans', 'soybean oil, soy lecithin, soy protein'),
    ('canola', 'Canola (rapeseed)', 'canola oil, margarine'),
    ('beet', 'Sugar beet', 'any “sugar” not labelled cane'),
    ('cotton', 'Cotton', 'cottonseed oil in fried snacks'),
    ('alfalfa', 'Alfalfa', 'animal feed'),
    ('papaya', 'Papaya', 'from Hawaii and China'),
    ('potato', 'Potato', 'some US varieties'),
    ('squash', 'Zucchini & yellow squash', 'some US crops'),
]
HIGH_RISK_NOTE = 'Source: Non-GMO Project high-risk list. Sugarcane joins the list in December 2028.'

HIDDEN = ['Corn syrup & high-fructose corn syrup', 'Glucose syrup', 'Maltodextrin', 'Dextrose', 'Modified starch',
          '“Vegetable oil” / soybean oil', 'Soy lecithin', 'Hydrolysed vegetable protein', '“Sugar” (from beet)',
          'Canola & cottonseed oil', 'Caramel colour', 'Cheese made with “FPC” rennet']

NIGERIA_TIMELINE = [
    ('2015', 'National Biosafety Management Agency (NBMA) Act creates Nigeria’s GMO regulator.'),
    ('2018', 'Bt cotton approved for commercial farming: the first GM crop in Nigeria’s fields.'),
    ('2019', 'Bt cowpea (beans) approved: SAMPEA 20-T, bred to resist the Maruca pod-borer.'),
    ('2022', 'HB4 GM wheat approved for import, for food and processing only, not for planting.'),
    ('2024', 'TELA GM maize approved: varieties SAMMAZ 72T, 73T, 74T and 75T.'),
    ('2026', 'NBMA suspends four unapproved GM cotton varieties found in circulation.'),
]
NIGERIA_NOTE = ('Imports of GM grain need an NBMA permit, but open-market food is not labelled. GM potato is only in '
                'confined field trials. GM okra and Golden Rice have not been approved.')

LABELS = [
    ('Certified organic', 'USDA Organic, EU organic and other organic certifications do not allow GM seed or ingredients.'),
    ('Non-GMO Project Verified', 'A third-party check used in the US and Canada, including tests on high-risk ingredients.'),
    ('EU labelling', 'In the European Union, any food with more than 0.9% GM content must say so on the label.'),
    ('US “bioengineered”', 'Required in the US since 2022, but it can hide behind a QR code, and highly refined oils and '
     'sugars were exempted until a federal appeals court ruled against that exemption.'),
]

SHOP_W = dict(
    title='Shopping the Western aisle',
    lead='In a supermarket the GM ingredients hide in packets, not in the fresh produce. Shop the edges of the store, read the '
         'back of every packet, and use this page as your map.',
    safe=[
        ('Oats', 'No GM oats exist. Choose plain rolled oats; flavoured sachets add maltodextrin and sugar.'),
        ('Wheat & flour', 'Nearly all wheat is non-GM. One drought-tolerant GM wheat (HB4) is grown in Argentina and is approved for import into Nigeria for processing.'),
        ('Rice', 'No GM rice is grown commercially. Golden Rice was halted by a Philippine court in 2024.'),
        ('Lentils, chickpeas & dried beans', 'Non-GM in Western shops (see page {market} for Nigerian cowpea).'),
        ('Fruit & vegetables', 'Almost all are non-GM. The exceptions are some Hawaiian papaya, some US zucchini and yellow squash, a few US potato and apple varieties, the pink pineapple and a purple tomato sold in the US.'),
        ('Fish, eggs & meat', 'No GM fish is farmed any more: AquaBounty ended its GM salmon farming in December 2024. Animals may eat GM feed, so organic or pasture-raised is the cleaner choice.'),
    ],
    label=[
        ('Bread', 'soybean oil, soy flour, “sugar”, corn syrup'),
        ('Breakfast cereal', 'corn, sugar, maltodextrin, “natural flavours”'),
        ('Ketchup & sauces', 'high-fructose corn syrup, modified starch'),
        ('Mayonnaise & dressings', 'soybean or canola oil'),
        ('Margarine & spreads', 'soybean, canola or cottonseed oil'),
        ('Stock cubes & gravies', 'maltodextrin, hydrolysed soy protein'),
        ('Chocolate & biscuits', 'soy lecithin, beet sugar, glucose syrup'),
        ('Cheese', 'FPC rennet (made with GM microbes)'),
    ],
    swaps=[
        ('“Vegetable oil”', 'Olive oil, groundnut oil, unbleached red palm oil or butter'),
        ('Sugary cereal', 'Rolled oats (p. {w_oats})'),
        ('Ketchup', 'Real Tomato Ketchup (p. {cond})'),
        ('Stock cubes', 'Homemade stock or Cube-Free Seasoning (p. {found})'),
        ('White sugar', 'Cane sugar, honey or dates'),
        ('Margarine', 'Butter or olive oil'),
        ('White pasta & bread', 'Whole-wheat pasta and No-Knead Bread (p. {w_bread})'),
    ],
    spray='Oats and lentils are not GM, but some farmers spray them with glyphosate just before harvest to dry the crop. '
          'If your budget allows, buy these two organic.',
)

SHOP_N = dict(
    title='Shopping the Nigerian market',
    lead='The open market is the best non-GMO shop in the world: almost everything there is whole, local and unpackaged. '
         'Only three GM crops are approved for Nigerian farms so far: cotton, cowpea (beans) and maize. Here is how to shop around them.',
    items=[
        ('beans', 'Beans', 'Ask for traditional varieties by name: oloyin (honey beans), drum, olotu or white beans. The GM cowpea is SAMPEA 20-T; buy from sellers and farmers you trust. Pick out stones and weevil-holed beans.'),
        ('rice', 'Rice', 'Local rice (ofada, Abakaliki and other Nigerian rice) is non-GM. Pick out stones and wash well.'),
        ('yam', 'Yam, cassava, plantain', 'No GM yam, cassava or plantain is approved for farming in Nigeria. Choose firm tubers without soft spots or mould.'),
        ('flour', 'Garri & flours', 'Garri must be properly fermented and roasted dry. Buy from reputable sellers; it should smell slightly sour, not of raw cassava.'),
        ('egusi', 'Egusi, ogbono & groundnuts', 'Choose dry, clean, evenly coloured seeds. Throw away mouldy, shrivelled or bitter ones: they may carry aflatoxin.'),
        ('palm_oil', 'Palm oil', 'Buy fresh, unbleached red palm oil from a trusted source. Regulators in West Africa have found palm oil coloured with banned Sudan dyes: avoid oil that is unnaturally bright or stains hands deep red.'),
        ('oil', '“Vegetable oil”', 'Most imported vegetable oil is soybean oil, and much of the world’s soy is GM. Use groundnut oil or palm oil instead.'),
        ('stock', 'Stock cubes', 'Most cubes are salt, flavour enhancers, refined fat and fillers such as maltodextrin. Season with crayfish, iru and the Cube-Free Seasoning on page {found}.'),
    ],
    maize='TELA maize (SAMMAZ 72T–75T) cannot be told apart by eye. For ogi, kunu and roasted corn, buy from farmers who save their own seed, or use millet and sorghum, which have no GM varieties.',
    season='Tomatoes and peppers are cheapest in the dry season, roughly December to March. Buy in bulk then and cook them into Pepper Base (page {found}) to keep.',
)

PANTRY_W = [('oats', 'Rolled oats'), ('flour', 'Whole-wheat flour'), ('rice', 'Brown rice'), ('lentils', 'Lentils'),
            ('beans', 'Dried beans'), ('tomato_can', 'Canned tomatoes'), ('oil', 'Olive oil'), ('garlic', 'Garlic'),
            ('onion', 'Onions'), ('spice', 'Spices'), ('honey', 'Honey'), ('egg', 'Eggs')]
PANTRY_N = [('beans', 'Beans'), ('flour', 'Garri & elubo'), ('rice', 'Local rice'), ('seeds', 'Millet & sorghum'),
            ('egusi', 'Egusi'), ('ogbono', 'Ogbono'), ('crayfish', 'Crayfish'), ('iru', 'Iru / dawadawa'),
            ('dried_fish', 'Dried fish'), ('palm_oil', 'Palm oil'), ('dried_pepper', 'Dried pepper'), ('ginger', 'Ginger')]

BUDGET = dict(
    title='Eat well on little money',
    lead='Healthy food is not expensive food. The cheapest foods in any market (beans, grains, roots, greens and eggs) are '
         'also some of the most nourishing. These ten habits stretch every naira and every dollar.',
    rules=[
        ('Pair beans with a grain', 'Beans and grains together give complete protein, like meat, for a fraction of the price: akara and ogi, beans and rice, moi moi and pap.'),
        ('Buy whole and in season', 'A whole chicken, a basin of tomatoes in the dry season, a bag of oats: whole food is cheaper per meal than anything in a packet.'),
        ('Cook once, eat twice', 'Every soup and stew in this book keeps well. Double it, and tomorrow’s lunch costs no extra fuel.'),
        ('Let protein flavour, not fill', 'A little crayfish, dried fish or meat flavours a whole pot of greens or beans. Use meat as the seasoning, not the centre.'),
        ('Soak your beans', 'Soaking overnight cuts cooking time and fuel and makes beans easier to digest.'),
        ('Save fuel with a fireless cooker', 'Bring the pot to the boil, then let an insulated box finish the cooking. See opposite.'),
        ('Grow your greens', 'Ugu, waterleaf, scent leaf and tomatoes grow in a sack by the door. See opposite.'),
        ('Waste nothing', 'Bones and vegetable ends make stock; stale bread makes breadcrumbs; overripe bananas make pancakes and cookies.'),
        ('Drink water', 'Water and homemade zobo cost far less than soft drinks, and carry no syrup.'),
        ('Plan the week', 'A plan and a list stop impulse buying. Use the meal plans on page {plans}.'),
    ],
    fireless=[
        ('Bring to the boil', 'Cook beans, rice or stew on the fire until boiling hard for 5–10 minutes, lid on.'),
        ('Pack the box', 'Line a box or basket with old blankets, dry grass or crumpled paper, at least a hand thick.'),
        ('Tuck it in', 'Put the hot pot in, lid tight, and pack more insulation on top and around it.'),
        ('Wait and eat', 'Leave 2–4 hours: beans and stews finish cooking in their own heat. Reboil before serving.'),
    ],
    sack=[
        ('Fill the sack', 'Roll down a strong sack. Put a column of stones in the middle for drainage, with soil and compost around it.'),
        ('Plant the sides', 'Cut small holes around the sides and push in ugu or waterleaf cuttings. Sow tomatoes and scent leaf on top.'),
        ('Water the stones', 'Pour water into the stone column every morning so it soaks out to the roots.'),
        ('Harvest often', 'Cut leaves from the outside first. One sack can keep a family in greens for months.'),
    ],
)

BASICS = dict(
    tools=[('pot', 'Pot with lid'), ('pan', 'Frying pan'), ('knife', 'Sharp knife & board'), ('spoon', 'Wooden spoon'),
           ('bowl', 'Mixing bowls'), ('sieve', 'Sieve'), ('blender', 'Blender, or grinding stone'), ('mortar', 'Mortar & pestle'),
           ('tray', 'Baking dish or tray'), ('whisk', 'Whisk or fork'), ('masher', 'Masher'), ('jar', 'Clean jars with lids')],
    measures=[('1 cup', '240 ml'), ('½ cup', '120 ml'), ('1 tablespoon (tbsp)', '15 ml = 3 tsp'), ('1 teaspoon (tsp)', '5 ml'),
              ('1 pinch', 'what you can hold between finger and thumb')],
    ovens=[('160 °C', '325 °F', '3'), ('180 °C', '350 °F', '4'), ('190 °C', '375 °F', '5'), ('200 °C', '400 °F', '6'),
           ('220 °C', '425 °F', '7'), ('230 °C', '450 °F', '8'), ('240 °C', '475 °F', '9')],
    heat=[(1, 'Low', 'small, steady flame: simmering, melting, keeping warm'),
          (2, 'Medium', 'flame touches the pot: frying onions, cooking sauces'),
          (3, 'High', 'full flame: boiling water, browning meat')],
    cuts=[('Chop', 'rough pieces, about 1–2 cm'), ('Dice', 'neat cubes, about 1 cm'), ('Slice', 'thin, even slices'),
          ('Mince', 'as fine as you can'), ('Shred', 'thin strips, for greens and cabbage')],
)

SAFETY = [
    ('Wash hands, boards and knives', 'Wash with soap before cooking and after handling raw meat, fish or eggs. Keep raw meat away from food that will not be cooked.'),
    ('Cook chicken right through', 'Cook chicken until the juices run clear and the centre reaches 74 °C. Never wash raw chicken: it splashes germs around the kitchen.'),
    ('Boil kidney beans hard', 'Raw or undercooked red kidney beans are poisonous. Soak them, then boil hard for at least 10 minutes before simmering.'),
    ('Cool rice fast', 'Cooked rice can grow germs that survive reheating. Cool it within an hour, keep it cold and eat it within a day.'),
    ('Throw out mouldy nuts and grains', 'Mould on groundnuts, egusi, maize and dried pepper can make aflatoxin, which damages the liver. When in doubt, throw it out.'),
    ('Respect cassava', 'Never eat bitter cassava raw. Garri, fufu and lafun are safe because fermenting and cooking remove the natural cyanide.'),
    ('Do not burn the meat', 'Charred, smoking fat on a grill forms harmful compounds. Grill over glowing embers, not flames, and cut off black bits.'),
    ('Go easy on old frying oil', 'Do not reuse frying oil more than two or three times, and never once it smokes, darkens or smells sharp.'),
    ('Store leftovers safely', 'Refrigerate within 2 hours and eat within 3–4 days. No fridge? Bring soups and stews to a full boil morning and evening and keep them covered.'),
    ('Use clean water', 'Boil or filter drinking water. Wash vegetables and fruit well, especially those eaten raw.'),
]

FOUNDATIONS = [
    dict(id='pepperbase', title='Pepper Base', local='the start of stews, jollof and sauces', makes='about 4 cups',
         ing=[('tomato', '6 large tomatoes'), ('bell_pepper', '4 red bell peppers (tatashe)'), ('chili', '2–3 scotch bonnets'), ('onion', '2 onions')],
         method=['Wash and roughly chop everything. Blend smooth with as little water as possible.',
                 'Pour into a wide pot and boil uncovered on medium heat for 20–30 minutes, stirring now and then, until thick and no longer watery.',
                 'Cool. Keep in clean jars in the fridge for 1 week, or freeze flat in bags for 3 months.'],
         use='Use 1–2 cups for a pot of stew, jollof, ayamase or egg sauce.',
         v=dict(s='blender', add=['tomato', 'bell_pepper', 'chili', 'onion'], fill='pepper_blend', inn=[], heat=0, act='blend', t=None, temp=None, lid=False)),
    dict(id='stock', title='Homemade Stock', local='bones and vegetable ends into liquid gold', makes='about 2 litres',
         ing=[('chicken', 'Bones or meat trimmings (about 1 kg)'), ('onion', '1 onion, halved'), ('carrot', 'Carrot and celery ends'), ('herbs', 'Bay leaf, thyme, 6 peppercorns')],
         method=['Put everything in a large pot and cover with 3 litres of cold water.',
                 'Bring to the boil, skim off the grey foam, then simmer gently for 1½–2 hours.',
                 'Strain, cool and lift off the fat. Freeze in cups or ice-cube trays for up to 3 months.'],
         use='Use wherever a recipe says stock. For a vegetable stock, use only vegetable ends and simmer for 45 minutes.',
         v=dict(s='pot', add=['chicken', 'onion', 'carrot', 'herbs'], fill='broth', inn=[], heat=1, act='simmer', t='2 h', temp=None, lid=False)),
    dict(id='seasoning', title='Cube-Free Seasoning', local='replaces stock cubes in every pot', makes='about 1 cup',
         ing=[('crayfish', '½ cup dried crayfish'), ('iru', '2 tbsp dried iru or dawadawa (optional)'), ('ginger', '1 tbsp ground ginger and 1 tbsp garlic powder'),
              ('herbs', '1 tbsp dried thyme and 1 tbsp curry powder'), ('salt', '1 tbsp salt (optional)')],
         method=['Pick through the crayfish and toast it in a dry pan for 2 minutes, until fragrant.',
                 'Cool, then blend or grind everything to a fine powder.',
                 'Keep in a dry, airtight jar for up to 1 month.'],
         use='Use 1–2 teaspoons in place of each stock cube. Taste before adding more salt.',
         v=dict(s='pan', add=['crayfish', 'iru', 'ginger'], fill=None, inn=['crayfish'], heat=1, act='toast', t='2 min', temp=None, lid=False)),
    dict(id='green', title='Green Seasoning', local='an all-purpose herb marinade', makes='about 1 cup',
         ing=[('herbs', '1 big bunch of parsley, basil or scent leaf'), ('onion', '1 onion or 4 spring onions'), ('garlic', '6 cloves garlic and a thumb of ginger'),
              ('lemon', 'Juice of 1 lemon or lime'), ('oil', '4 tbsp olive or groundnut oil, ½ tsp salt')],
         method=['Wash the herbs well and shake dry.',
                 'Blend everything to a thick, bright green paste.',
                 'Keep in a jar under a thin layer of oil in the fridge for 1 week, or freeze in ice-cube trays.'],
         use='Rub on chicken or fish before cooking, or stir a spoonful into soups, beans and rice.',
         v=dict(s='blender', add=['herbs', 'garlic', 'lemon', 'oil'], fill='green_sauce', inn=[], heat=0, act='blend', t=None, temp=None, lid=False)),
]

PART_ONE = dict(
    title='The Western Kitchen',
    lead='Breakfasts, soups, salads, mains and bakes from Europe and North America, rebuilt from whole food. No packet sauces, '
         'no seed-oil margarine, no corn-syrup ketchup: just the dishes themselves, cooked the way they began.',
)
PART_TWO = dict(
    title='The Nigerian Kitchen',
    lead='From akara at dawn to pepper soup at night: the soups, swallows, rice, beans and grills of Nigeria, made the '
         'traditional way, with traditional seed, and without a single stock cube.',
)

SWALLOW_INTRO = ('Swallows are the soft doughs eaten with Nigerian soups: pinch a piece, shape it with your fingers, dip it in soup '
                 'and swallow. They are filling and cheap, but some are almost pure starch. The trick is the portion and the '
                 'base: choose whole yam, millet or plantain more often, and fill half the bowl with soup and greens.')

DRINKS_INTRO = 'Two traditional drinks that beat any soft drink: deep red zobo and creamy tiger-nut kunu.'
SNACKS_INTRO = 'When hunger strikes between meals, reach for one of these instead of a packet.'
CONDIMENTS_INTRO = ('The bottles and sachets on supermarket shelves are where hidden corn syrup, soybean oil and modified '
                    'starch live. These four take minutes and keep for days.')

# 7-day plans: (breakfast, lunch, dinner) per day; ids refer to recipes, 'left:<id>' = leftovers, '+' joins items
PLANS = [
    dict(title='A week in the Western kitchen', note='Cook the chili, the shepherd’s pie and the minestrone in big pots and eat each one twice. Bake one loaf for the week.',
         days=[('w_oats', 'w_lentilsoup+w_bread', 'w_chili'),
               ('w_omelette+w_bread', 'left:w_chili', 'w_fish'),
               ('w_pancakes', 'w_salad', 'w_shepherd'),
               ('w_oats', 'left:w_shepherd', 'w_minestrone+w_bread'),
               ('w_beans', 'left:w_minestrone', 'w_pizza'),
               ('w_shakshuka+w_bread', 'w_peppers', 'w_roastchk'),
               ('w_pancakes', 'w_chknoodle', 'w_bolognese')],
         snacks='w_cookies'),
    dict(title='A week in the Nigerian kitchen', note='Cook the egusi, okra and stew in big pots and eat them twice. Rotate the swallows.',
         days=[('n_akara', 'n_porridge', 'n_egusi+sw:Eba'),
               ('n_yamegg', 'left:n_egusi+sw:Pounded Yam', 'n_peppersoup'),
               ('n_moimoi', 'n_jollof', 'n_okra+sw:Amala'),
               ('n_plantain', 'left:n_jollof+left:n_moimoi', 'n_gbegiri+sw:Amala'),
               ('drink:kunu+snack:Boli & Epa', 'left:n_okra+sw:Oat Swallow', 'n_ofada'),
               ('n_asaro', 'n_suya+w_salad', 'n_eforiro+sw:Unripe Plantain'),
               ('n_moimoi', 'n_coconut+n_stew', 'n_groundnut+sw:Tuwo Shinkafa')],
         snacks='drink:zobo'),
]

GLOSSARY = [  # English, Yoruba, Igbo, Hausa ('—' = no common name, or none we could verify)
    ('Beans (cowpea)', 'Ewa', 'Agwa', 'Wake'),
    ('Yam', 'Isu', 'Ji', 'Doya'),
    ('Cassava', 'Ege, gbaguda', 'Akpu', 'Rogo'),
    ('Maize (corn)', 'Agbado', 'Oka', 'Masara'),
    ('Millet', 'Jero', '—', 'Gero'),
    ('Sorghum (guinea corn)', 'Oka baba', '—', 'Dawa'),
    ('Plantain', 'Ogede agbagba', '—', '—'),
    ('Groundnut (peanut)', 'Epa', 'Ahuekere', 'Gyada'),
    ('Melon seed', 'Egusi', 'Egwusi', 'Agushi'),
    ('Bush mango seed', 'Apon', 'Ogbono', '—'),
    ('Tiger nut', 'Imumu', 'Aki Hausa', 'Aya'),
    ('Coconut', 'Agbon', 'Aki oyibo', 'Kwakwa'),
    ('Okra', 'Ila', 'Okwuru', 'Kubewa'),
    ('Garden egg', 'Igba', 'Anara', 'Gauta'),
    ('Chilli pepper', 'Ata', 'Ose', 'Barkono'),
    ('Scotch bonnet', 'Ata rodo', '—', 'Atarugu'),
    ('Red bell pepper', 'Tatase', '—', 'Tattasai'),
    ('Onion', 'Alubosa', 'Yabasi', 'Albasa'),
    ('Ginger', 'Atale', 'Jinja', 'Citta'),
    ('Garlic', 'Ayu', 'Galiki', 'Tafarnuwa'),
    ('Palm oil', 'Epo pupa', 'Mmanu nri', 'Manja'),
    ('Locust beans', 'Iru', '—', 'Dawadawa'),
    ('Crayfish', 'Ede', 'Oporo', 'Jatan lande'),
    ('Stockfish', 'Panla', 'Okporoko', '—'),
    ('Bitter leaf', 'Ewuro', 'Onugbu', 'Shuwaka'),
    ('Jute leaf', 'Ewedu', '—', 'Lalo'),
    ('Scent leaf (African basil)', 'Efinrin', 'Nchanwu', 'Daidoya'),
    ('Waterleaf', 'Gbure', 'Mgbolodi', '—'),
    ('Fluted pumpkin leaf', '—', 'Ugu', '—'),
    ('Baobab leaf', '—', '—', 'Kuka'),
    ('Hibiscus (roselle)', 'Isapa', '—', 'Yakuwa, zobo'),
    ('Grains of selim', 'Eeru', 'Uda', 'Kimba'),
    ('Calabash nutmeg', 'Ariwo', 'Ehuru', '—'),
    ('Pap (fermented grain)', 'Ogi, eko', 'Akamu', 'Koko'),
    ('Honey', 'Oyin', 'Mmanu anu', 'Zuma'),
    ('Fish', 'Eja', 'Azu', 'Kifi'),
    ('Salt', 'Iyo', 'Nnu', 'Gishiri'),
    ('Water', 'Omi', 'Mmiri', 'Ruwa'),
]
GLOSSARY_NOTE = 'Spellings are given without tone marks and vary between dialects. “—” means there is no common name, or none we could verify.'

ABOUT = [
    'Stephen Wisdom is a Nigerian author and health advocate. His first book, <i>Commandments of Health</i>, looks at the '
    'hidden chemical load in modern food, the rise of engineered seed, the ingredients hiding in plain sight on our labels, '
    'and the foods God gave us for our wellbeing.',
    'He writes from a conviction that health is a stewardship: that every person can take back responsibility for what '
    'goes on their plate, whatever their income, and that the answer to processed food is not a pill but a pot.',
    '<i>The Non-GMO Master Cookbook</i> is the practical companion to that message: the recipes, the shopping lists and the '
    'step-by-step pictures to turn conviction into dinner.',
]
COH_BLURB = ('The book that started it all: a wake-up call about the chemicals, engineered crops and hidden ingredients in '
             'everyday food, and a return to the foods given to us for our health.')

SOURCES = [
    ('Nutrition data', 'USDA FoodData Central, SR Legacy (fdc.nal.usda.gov); FAO/INFOODS Food Composition Table for Western Africa, 2019 (fao.org/infoods); FDA Daily Values for nutrition labels.'),
    ('GM crops in Nigeria', 'National Biosafety Management Agency (nbma.gov.ng): approvals of Bt cotton (2018), Bt cowpea SAMPEA 20-T (2019), HB4 wheat import (2022) and TELA maize SAMMAZ 72T–75T (2024); 2026 suspension of unapproved GM cotton.'),
    ('High-risk crops', 'Non-GMO Project, “What is GMO?” and the high-risk crop list (nongmoproject.org).'),
    ('Labelling', 'EU Regulations 1829/2003 and 1830/2003 (0.9% threshold); USDA National Bioengineered Food Disclosure Standard.'),
    ('Glyphosate', 'IARC Monographs volume 112 (2015); US EPA and EFSA glyphosate assessments.'),
    ('GM food safety', 'World Health Organization, “Food, genetically modified”, questions and answers.'),
    ('Food safety', 'USDA Food Safety and Inspection Service; UK NHS food-safety guidance on rice and kidney beans; WHO fact sheet on mycotoxins (aflatoxin).'),
]

BACK = dict(
    blurb='Two kitchens. One table. No engineered ingredients, no stock cubes, no hidden syrups: just real food, '
          'explained step by step.',
    points=['42 whole-food recipes from the Western and Nigerian kitchens',
            'A picture for every step: over 250 original illustrations',
            'Nutrition, health benefits and a budget swap for every dish',
            'Non-GMO shopping guides for the supermarket and the open market',
            'Meal plans, a swallow guide, drinks, snacks and a four-language glossary'],
    quote=('Your health is not an accident.', 'Commandments of Health'),
)

WISDOM = [  # rotates across the recipe spreads; Commandments of Health lines are quoted verbatim from that book
    ('Every herb bearing seed… to you it shall be for meat.', 'Genesis 1:29'),
    ('Read a label before it goes into your cart.', 'Commandments of Health'),
    ('Beloved, I wish above all things that thou mayest prosper and be in health.', '3 John 1:2'),
    ('A seed you can save is a seed you can trust.', 'Kitchen wisdom'),
    ('Small, faithful decisions compound.', 'Commandments of Health'),
    ('Better is a dinner of herbs where love is, than a stalled ox and hatred therewith.', 'Proverbs 15:17'),
    ('Let them give us pulse to eat, and water to drink.', 'Daniel 1:12'),
    ('The cheapest foods in the market are often the most nourishing.', 'Kitchen wisdom'),
    ('Your health is not an accident.', 'Commandments of Health'),
    ('Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.', '1 Corinthians 10:31'),
    ('Protect the temple you were given.', 'Commandments of Health'),
    ('Cook once, eat twice, waste nothing.', 'Kitchen wisdom'),
    ('He causeth the grass to grow for the cattle, and herb for the service of man: that he may bring forth food out of the earth.', 'Psalm 104:14'),
    ('Start with one commandment.', 'Commandments of Health'),
    ('Your Health. Your Responsibility. Your Command.', 'Commandments of Health'),
]
