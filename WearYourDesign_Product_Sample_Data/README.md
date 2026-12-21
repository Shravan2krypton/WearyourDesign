# WearYourDesign — Product Sample Data

This package contains product data only for all three WearYourDesign catalog sections.

## Included files
- `products_clothing.json` — 100 products
- `products_accessories.json` — 100 products
- `products_jewellery.json` — 100 products
- `product_images_urls.csv` — image reference/path for every product, mapped by product ID and SKU

**Total: 300 products.** Each JSON record retains all sample fields, including ID, slug, name, category, price, compare-at price, description, material, badge, rating, review count, customizability, colors, sizes, image metadata, created date, SKU, stock quantity, active status, and featured status.

## Image information
The `image` object and CSV identify three image modes:
- `remote_demo`: contains an external image URL (requires internet access; URLs are demo references).
- `local_asset`: contains an application-relative path such as `/images/products/clothing/tshirt-front.svg`. These are paths only; the image files are **not** included in this ZIP.
- `placeholder`: contains placeholder label/tone metadata and has no image URL.

This ZIP includes image URLs and local paths, not downloaded image binaries. Replace/verify demo URLs and local paths with your final licensed/generated product photography before production.

## Usage
Import the JSON files into your seed workflow, or use `product_images_urls.csv` to map image references to products by `product_id`/`sku`. Keep the existing product fields and IDs intact when integrating.
