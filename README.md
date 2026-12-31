# Proxera Mall walk-in 3D store

**Demo:** double-click `start-demo.bat`. It opens http://localhost:4173 and needs no internet.
After changing any file, run `npm run build` first so the demo picks it up.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` | Builds the site into `dist/`, ready for Vercel, Netlify or any static host |
| `npm run models` | Lists which products still need a 3D model |
| `npm run photos` | Rebuilds web photos and cutouts after you change `images/` |

## Adding a 3D model

Save it as `public/models/<product-slug>.glb`, using a name from `npm run models`, then build.
Size and position are set automatically. A missing or broken file shows the product photo instead.

## Rooms

- **Doors:** two watchmen salute and show the visitor in when they press Enter Store.
- **Fitting Rooms** (back left): pick clothing from the rail, or press "Try it on" on a product. The curtain closes and the model comes out wearing it.
- **Pay & Book** (back right): the manager's counter, for paying for the shopping bag or booking a visit.

Payments and bookings are a demo. Nothing is charged, and bookings are saved only in the visitor's own browser.

## Where things are

- `src/wear.js`: which clothes can be tried on, and which part of each photo is the fabric
- `src/three/SideRooms.jsx`, `Person.jsx`, `ShopBag.jsx`: the two rooms, the people, the shopping bag

- `src/data.js`: products, prices, features, zones
- `src/three/`: storefront, room, camera moves, product view
- `src/ui/`: shopping bag, pay and booking panels, wishlist, search, product list
- `original-site.html`: the site as it was before this project

Add `?view=list` to the address to open the 2D product list directly.

## Earlier versions

Each build step is tagged in git: `step-0-original`, `step-1-room`, `step-2-entrance`,
`step-3-navigation`, `step-4-product`, `step-5-polish`.
