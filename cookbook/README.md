# The Non-GMO Master Cookbook

A 120-page A4 cookbook by Stephen Wisdom, a companion to *Commandments of Health*.
The finished book is `NON-GMO_MASTER_COOKBOOK.pdf`.

- **Part One: The Western Kitchen** has 20 recipes and condiments.
- **Part Two: The Nigerian Kitchen** has 22 recipes, the swallow guide, drinks and snacks.
- **Front and back matter** covers GMO and label guides, market shopping, budget cooking, safety, meal plans, nutrition tables, a four-language glossary and an index.

Every recipe is a two-page spread. The left page has the dish, ingredients and nutrition per serving. The right page has six illustrated steps, health benefits, a non-GMO check and a budget swap.

## Build

```
cd build
python3 book.py          # whole book -> build/out/book.pdf
python3 book.py 22-23    # a page range -> build/out/part.pdf
```

This needs Python 3 with Pillow, and Node with Playwright's Chromium. `pdf.cjs` prints the HTML and fits text into each frame. It reports any frame that still overflows.

## Sources

| Folder | Contents |
| --- | --- |
| `data/` | Recipes, front and back matter text, and the nutrition table. Nutrient values come from USDA FoodData Central and the FAO/INFOODS West Africa tables. |
| `build/` | Page templates, the illustration library (`icons.py`, `illus.py`, `dishart.py`) and the page map (`pagemap.py`). |
| `assets/photos/` | Creative Commons dish photos from Openverse (Western dishes) and Wikimedia Commons (Nigerian dishes). Credits are in `credits.json` and on page 119. `tools/` holds the search and download scripts (`fetch_openverse.py`, `fetch_commons.py`, `fetch_wiki.py`, `fetch_finals.py`, and `upgrade_flickr.py` for larger copies of Flickr photos). |
| `fonts/` | Inter, Playfair Display and Anton. `tools/make_static_fonts.py` freezes the variable fonts into the static weights in `fonts/static/`, so the PDF embeds normal TrueType subsets. |
