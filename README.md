# ÉCORCE Perfume House

Upload the extracted contents to your repository root. Keep index.html and assets together. In GitHub Pages, choose the branch and root folder. No build is required.

## Local preview

Run `python3 -m http.server 8080` from this folder and visit http://localhost:8080/ in a browser. Opening the HTML directly can block model loading.

## Editing

- index.html holds the storefront layout.
- assets/css contains base, hero, motion and house styles.
- assets/js/app.js contains product details, prices, navigation, galleries and shopping bag.
- src/viewer.js contains the editable Three.js renderer. After changes run `npm install` and `npm run bundle` to regenerate assets/js/viewer.js.
- assets/models contains GLB models with embedded WebP textures. The fallback is a 6 by 6 rotation sheet for each scent in assets/images/rotation.
- assets/images/products and assets/images/editorial contain WebP photography and renders. Preserve case in paths.
- assets/fonts and assets/licenses include local fonts and license notices.

The bag uses browser storage. Checkout is a demonstration and sends no payment or order. The scent finder runs locally.
