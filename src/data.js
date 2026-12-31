// Product catalogue. Ids 0-8 are the original products, in their original order,
// so carts and wishlists saved in a visitor's browser keep working.
// Prices are sample values.
//
// photos: files in /images. After changing them run: npm run photos
// model:  the GLB looked for at public/models/<slug>.glb. No file = photo on a stand.
// size:   height in metres of the photo as displayed in the showroom.
// explode: gives headphones the "See inside" view.

export const ZONES = [
  { id: 'audio', label: 'Audio', line: 'Hear every layer' },
  { id: 'phones', label: 'Phones', line: 'Pick one up' },
  { id: 'computers', label: 'Computers', line: 'Ready for work' },
  { id: 'watches', label: 'Watches', line: 'Time, well kept' },
  { id: 'cameras', label: 'Cameras', line: 'See it differently' },
  { id: 'home', label: 'Home', line: 'For every room' },
  { id: 'fashion', label: 'Fashion', line: 'Wear the season' },
];

// Rooms off the back of the hall. side: -1 left, 1 right.
export const ROOMS = [
  { id: 'fitting', label: 'Fitting Rooms', line: 'Try it on', side: -1 },
  { id: 'desk', label: 'Pay & Book', line: 'Our manager will help', side: 1 },
];

const p = (slug, name, price, zone, photos, features, extra = {}) => ({ slug, name, price, zone, photos, features, ...extra });

export const PRODUCTS = [
  p('realme-c21y', 'realme C21Y', 129, 'phones', ['smartphone-1.webp', 'smartphone-2.webp'], ['6.5-inch display', '5000 mAh battery', 'Triple rear camera']),
  p('red-wireless-headphones', 'Red wireless headphones', 89, 'audio', ['headphone.png'], ['On-ear fit', 'Cushioned ear pads', 'Gloss red finish'], { size: 0.95, explode: '#a80f1e' }),
  p('lenovo-laptop', 'Lenovo laptop', 549, 'computers', ['laptop-1.webp', 'laptop-2.webp'], ['Slim silver body', 'Full keyboard with number pad', 'Narrow-edge screen'], { size: 1.05 }),
  p('blue-analogue-watch', 'Blue analogue watch', 39, 'watches', ['watch-1.webp', 'watch-2.webp'], ['Blue sunray dial', 'Blue leather-look strap', 'Stainless steel back']),
  p('canon-eos-3000d', 'Canon EOS 3000D', 429, 'cameras', ['camera-1.webp', 'camera/camera-3.webp', 'camera-2.webp'], ['18-megapixel sensor', '18-55 mm zoom lens', 'Full HD video and Wi-Fi'], { size: 1.05 }),
  p('samsung-double-door-fridge', 'Samsung double-door fridge', 379, 'home', ['fridge-1.webp', 'fridge-2.webp'], ['Separate top freezer', 'Brushed steel finish', 'Door shelves and vegetable drawer'], { size: 2 }),
  p('dell-wired-mouse', 'Dell wired mouse', 9, 'computers', ['mouse-1.webp', 'mouse-2.webp'], ['USB cable, no batteries', 'Scroll wheel', 'Fits either hand'], { size: 0.8 }),
  p('smart-television', 'Smart television', 299, 'home', ['tv-01.webp', 'tv-02.webp'], ['Slim-edge screen', 'Stands on two feet', 'Built-in smart apps'], { size: 1.15 }),
  p('tan-crossbody-bag', 'Tan crossbody bag', 49, 'fashion', ['bag.jpg'], ['Front flap', 'Adjustable shoulder strap', 'Tan finish'], { size: 0.62 }),

  p('black-over-ear-headphones', 'Black over-ear headphones', 79, 'audio', ['headphone2.png'], ['Over-ear fit', 'Deep cushions', 'Matte black finish'], { size: 0.95, explode: '#17181b' }),

  p('oneplus-phone-marble', 'OnePlus phone, marble blue', 399, 'phones', ['mobile/mobile-2.png'], ['Edge-to-edge screen', 'Punch-hole front camera', 'Rounded metal frame']),
  p('curved-screen-phone', 'Curved-screen phone, black', 249, 'phones', ['mobile/mobile-3.png'], ['Curved-edge screen', 'Slim bezels', 'Black finish'], { size: 0.8 }),
  p('midnight-blue-phone', 'Tall-screen phone, midnight blue', 229, 'phones', ['mobile/mobile-4.png'], ['Tall display', 'Rounded corners', 'Dark blue finish'], { size: 0.8 }),
  p('oneplus-phone-blue', 'OnePlus phone, sky blue', 329, 'phones', ['mobile/mobile-5.png'], ['Triple rear camera', 'Punch-hole front camera', 'Matte sky blue back']),

  p('steel-bracelet-watch', 'Steel bracelet watch', 59, 'watches', ['watch/watch-1.jpg'], ['Steel link bracelet', 'Large-numeral dial', 'Analogue hands']),
  p('black-day-date-watch', 'Black day-date watch', 45, 'watches', ['watch/watch-3.png'], ['Day and date window', 'Black link bracelet', 'Ridged bezel']),
  p('black-minimal-watch', 'Black minimal watch', 119, 'watches', ['watch/watch-4.jpg'], ['Clean black dial', 'Black link bracelet', 'Slim hour markers']),
  p('black-leather-watch', 'Black leather-strap watch', 69, 'watches', ['watch/watch-5.jpg'], ['Layered dial', 'Buckle strap', 'Amber accents']),

  p('mixer-grinder', 'Mixer grinder with three jars', 65, 'home', ['home/home-2.webp'], ['Three steel jars', 'Rotary speed control', 'White and purple body'], { size: 0.95 }),
  p('washing-machine', 'Twin-tub washing machine', 189, 'home', ['home/home-3.webp'], ['Separate wash and spin tubs', 'Top-loading', 'Dial controls'], { size: 1.35 }),

  p('grey-red-trainers', 'Grey and red trainers', 55, 'fashion', ['shoes/shoes-1.jpg'], ['Lace-up', 'Cushioned sole', 'Red side stripe'], { size: 0.5 }),
  p('blue-running-shoes', 'Blue running shoes', 65, 'fashion', ['shoes/shoes-2.png'], ['Knit upper', 'White foam sole', 'Lace-up'], { size: 0.55 }),
  p('red-running-shoes', 'Red running shoes', 65, 'fashion', ['shoes/shoes-3.jpg'], ['Breathable upper', 'White foam sole', 'Lace-up'], { size: 0.55 }),
  p('black-heels', 'Black heels', 59, 'fashion', ['shoes/shoes-4.png'], ['Pointed toe', 'High slim heel', 'Suede look'], { size: 0.62 }),
  p('black-sport-shoes', 'Black sport shoes', 59, 'fashion', ['shoes/shoes-5.jpg'], ['Mesh upper', 'Red sole detail', 'Lace-up'], { size: 0.62 }),

  ...[
    ['black-polo-shirt', 'Black polo shirt', 29, 'mens/mens-1.jpg', ['Two-button collar', 'Short sleeves', 'Embroidered chest']],
    ['sage-green-shirt', 'Sage green shirt', 35, 'mens/mens-2.jpg', ['Button-down front', 'Roll-up sleeves', 'Chest pocket']],
    ['maroon-print-tshirt', 'Maroon print T-shirt', 19, 'mens/mens-3.jpg', ['Round neck', 'Front print', 'Short sleeves']],
    ['grey-tweed-blazer', 'Grey tweed blazer', 119, 'mens/mens-4.jpg', ['Notched lapels', 'Two-button front', 'Textured weave']],
    ['tan-overshirt', 'Tan overshirt', 59, 'mens/mens-5.jpg', ['Two chest pockets', 'Full button front', 'Layering fit']],
    ['yellow-heart-top', 'Yellow heart-print top', 25, 'womens/womens-1.jpg', ['Heart print', 'Short sleeves', 'Relaxed fit']],
    ['leaf-print-dress', 'Leaf-print dress', 49, 'womens/womens-2.jpg', ['Tie waist', 'Knee length', 'Leaf print']],
    ['mint-co-ord-set', 'Mint co-ord set', 69, 'womens/womens-3.png', ['Matching top and trousers', 'Flared sleeves', 'All-over print']],
    ['maroon-gold-saree', 'Maroon and gold saree', 89, 'womens/womens-4.webp', ['Gold woven pattern', 'Contrast drape', 'Occasion wear']],
    ['wide-leg-jeans', 'Wide-leg jeans', 45, 'womens/womens-5.jpg', ['High waist', 'Wide leg', 'Mid-blue wash']],
    ['abstract-summer-shirt', 'Abstract summer shirt', 32, 'summer-wear/summer-wear-1.jpg', ['Open collar', 'Bold print', 'Short sleeves']],
    ['tropical-summer-shirt', 'Tropical summer shirt', 32, 'summer-wear/summer-wear-2.jpg', ['Open collar', 'Leaf and flower print', 'Short sleeves']],
    ['navy-floral-shirt', 'Navy floral shirt', 32, 'summer-wear/summer-wear-3.jpg', ['Button front', 'Pink floral print', 'Short sleeves']],
    ['grey-belted-shorts', 'Grey belted shorts', 29, 'summer-wear/summer-wear-4.jpg', ['Belt included', 'Side pockets', 'Above-knee length']],
    ['floral-summer-dress', 'Floral summer dress', 45, 'summer-wear/summer-wear-5.jpg', ['Tie waist', 'Short sleeves', 'Multicolour print']],
    ['navy-sport-hoodie', 'Navy sport hoodie', 49, 'winter-wear/winter-wear-1.jpg', ['Drawstring hood', 'Front pocket', 'Contrast chest panel']],
    ['colour-block-hoodie', 'Colour-block hoodie', 45, 'winter-wear/winter-wear-2.png', ['Three-tone panels', 'Drawstring hood', 'Ribbed cuffs']],
    ['striped-panel-hoodie', 'Grey and sand hoodie', 45, 'winter-wear/winter-wear-3.png', ['Three-colour panels', 'Front pocket', 'Drawstring hood']],
    ['green-fleece-jacket', 'Green fleece jacket', 69, 'winter-wear/winter-wear-4.png', ['High collar', 'Full zip', 'Zipped chest pocket']],
    ['teal-bomber-jacket', 'Teal bomber jacket', 79, 'winter-wear/winter-wear-5.png', ['Full zip', 'Ribbed collar and cuffs', 'Sleeve pocket']],
  ].map(([slug, name, price, photo, features]) => p(slug, name, price, 'fashion', [photo], features, { framed: true })),
].map((x, id) => ({ size: 0.9, ...x, id }));

export const photoKey = f => f.replace(/\.\w+$/, '').replace(/\//g, '-');
export const byZone = id => PRODUCTS.filter(x => x.zone === id);
export const zoneOf = id => ZONES.find(z => z.id === id);
export const money = n => '$' + n.toLocaleString('en-US');
