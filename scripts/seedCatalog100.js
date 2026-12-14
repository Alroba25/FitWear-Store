require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/database');
const Category = require('../src/modules/categories/category.model');
const Product = require('../src/modules/products/product.model');
const ShippingZone = require('../src/modules/shipping/shippingZone.model');

const CORE_CATEGORIES = [
  {
    name: 'Women',
    slug: 'women',
    description:
      'Refined silhouettes in breathable linen, fluid silk, and structured tailoring crafted for modern everyday dressing.',
    image: '/images/home/category-women.jpg',
    sortOrder: 1,
    isActive: true,
  },
  {
    name: 'Men',
    slug: 'men',
    description:
      'Architectural outerwear, tailored trousers, and elevated knitwear designed with clean lines and lasting comfort.',
    image: '/images/home/category-men.jpg',
    sortOrder: 2,
    isActive: true,
  },
  {
    name: 'Kids',
    slug: 'kids',
    description:
      'Soft organic cotton knits, relaxed sets, and durable everyday essentials tailored for comfort and movement.',
    image: '/images/home/category-kids.jpg',
    sortOrder: 3,
    isActive: true,
  },
  {
    name: 'Shoes',
    slug: 'shoes',
    description:
      'Handcrafted leather loafers, minimalist suede sneakers, and refined seasonal footwear built for all-day wear.',
    image: '/images/home/product-leather-loafer.jpg',
    sortOrder: 4,
    isActive: true,
  },
  {
    name: 'Bags',
    slug: 'bags',
    description:
      'Structured leather totes, sculpted crossbody silhouettes, and weekend carryalls with understated gold hardware.',
    image: '/images/home/product-atelier-tote.jpg',
    sortOrder: 5,
    isActive: true,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description:
      'Timeless finishing touches including full-grain leather belts, silk scarves, cashmere wraps, and curated eyewear.',
    image: '/images/home/featured-collection.jpg',
    sortOrder: 6,
    isActive: true,
  },
];

const DEFAULT_SHIPPING_ZONES = [
  { governorate: 'Cairo', shippingCost: 65, estimatedDelivery: '1–2 Business Days', isActive: true },
  { governorate: 'Giza', shippingCost: 65, estimatedDelivery: '1–2 Business Days', isActive: true },
  { governorate: 'Alexandria', shippingCost: 85, estimatedDelivery: '2–3 Business Days', isActive: true },
  { governorate: 'Qalyubia', shippingCost: 75, estimatedDelivery: '2–3 Business Days', isActive: true },
  { governorate: 'Dakahlia', shippingCost: 90, estimatedDelivery: '2–4 Business Days', isActive: true },
  { governorate: 'Sharqia', shippingCost: 90, estimatedDelivery: '2–4 Business Days', isActive: true },
  { governorate: 'Gharbia', shippingCost: 90, estimatedDelivery: '2–4 Business Days', isActive: true },
  { governorate: 'Red Sea', shippingCost: 120, estimatedDelivery: '3–5 Business Days', isActive: true },
  { governorate: 'Luxor', shippingCost: 125, estimatedDelivery: '3–5 Business Days', isActive: true },
  { governorate: 'Aswan', shippingCost: 130, estimatedDelivery: '3–5 Business Days', isActive: true },
];

const PALETTE = [
  { name: 'Obsidian Black', code: '#111111', short: 'BLK' },
  { name: 'Charcoal', code: '#222222', short: 'CHR' },
  { name: 'Warm Sand', code: '#E8E1D8', short: 'SND' },
  { name: 'Ivory', code: '#FAF9F6', short: 'IVR' },
  { name: 'Antique Gold', code: '#B89B5E', short: 'GLD' },
  { name: 'Espresso', code: '#4A3728', short: 'ESP' },
  { name: 'Olive Moss', code: '#4F5D46', short: 'OLV' },
  { name: 'Midnight Navy', code: '#1E2A3A', short: 'NVY' },
  { name: 'Camel', code: '#C19A6B', short: 'CML' },
  { name: 'Stone Grey', code: '#8C8881', short: 'STN' },
];

const CATEGORY_CATALOG_BLUEPRINTS = {
  women: {
    prefix: 'WMN',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      '/images/home/product-linen-trench.jpg',
      '/images/home/product-silk-blouse.jpg',
      '/images/home/category-women.jpg',
      '/images/home/featured-collection.jpg',
      '/images/home/hero-campaign.jpg',
    ],
    items: [
      ['Tailored Linen Trench Coat', 3450, 'Double-breasted European linen trench cut in a relaxed A-line silhouette with horn buttons and storm flaps.'],
      ['Draped Mulberry Silk Blouse', 2150, 'Fluid 19-momme silk blouse featuring concealed placket closure, French seams, and softly gathered cuffs.'],
      ['Pleated Wide-Leg Wool Trousers', 1980, 'High-rise tailored trousers crafted from lightweight virgin wool with crisp front pleats and side adjusters.'],
      ['Structured Double-Breasted Blazer', 2890, 'Canvas-interlined blazer with peak lapels, padded shoulders, and breathable viscose twill lining.'],
      ['Ribbed Cashmere-Blend Midi Dress', 2650, 'Fine-gauge knit dress that skims the silhouette with a clean boat neckline and subtle side vents.'],
      ['Belted Poplin Shirt Dress', 1850, 'Crisp Egyptian cotton poplin shirt dress finished with a tonal waist sash and deep side pockets.'],
      ['Relaxed Cashmere Crewneck Knit', 2490, 'Ultra-soft two-ply cashmere blend sweater knitted with raglan sleeves and ribbed trims.'],
      ['Satin Bias-Cut Slip Skirt', 1620, 'Lustrous matte-satin midi skirt cut on the bias for fluid movement and effortless day-to-evening pairing.'],
      ['Cropped Bouclé Atelier Jacket', 2780, 'Textured cotton-wool bouclé jacket accented with brushed gold-tone buttons and patch pockets.'],
      ['High-Waist Tailored Linen Shorts', 1290, 'Breathable washed-linen shorts featuring double front pleats, belt loops, and a clean cuffed hem.'],
      ['Sculpted Mock-Neck Sleeveless Top', 980, 'Heavyweight interlock jersey top engineered for clean layering under blazers and coats.'],
      ['Oversized Organic Cotton Poplin Shirt', 1380, 'Architectural boyfriend-fit button-down woven from long-staple Egyptian cotton with mother-of-pearl buttons.'],
      ['Tailored Waistcoat Vest', 1540, 'Minimalist four-button suiting vest designed to wear solo or layered over crisp shirting.'],
      ['Merino Wool Wrap Cardigan', 2190, 'Fine merino knit cardigan with a detachable self-tie belt and elongated ribbed cuffs.'],
      ['Fluid Crepe Wide-Leg Jumpsuit', 2750, 'One-piece evening-to-day jumpsuit tailored in matte crepe with a V-neckline and concealed back zip.'],
      ['Double-Faced Wool Atelier Coat', 4450, 'Hand-finished double-faced wool overcoat with wide notched lapels and a relaxed belted waist.'],
      ['Linen-Blend Culotte Trousers', 1650, 'Cropped wide-leg culottes woven in a cool linen-viscose blend for warm-weather tailoring.'],
      ['Pleated Chiffon Evening Blouse', 1890, 'Delicately micro-pleated blouse with sheer raglan sleeves and a soft tonal camisole lining.'],
      ['Structured Cotton Twill Trench Vest', 2250, 'Sleeveless trench layering piece with epaulettes, welt pockets, and an adjustable waist belt.'],
      ['Fine-Knit Ribbed Polo Top', 1320, 'Fitted short-sleeve knit polo with an open Johnny collar and breathable combed-cotton yarns.'],
    ],
  },
  men: {
    prefix: 'MEN',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      '/images/home/product-wool-overshirt.jpg',
      '/images/home/category-men.jpg',
      '/images/home/promo-banner.jpg',
      '/images/home/hero-campaign.jpg',
      '/images/home/featured-collection.jpg',
    ],
    items: [
      ['Structured Wool Overshirt', 2450, 'Mid-weight brushed wool-blend overshirt engineered with chest flap pockets and horn buttons for transitional layering.'],
      ['Tailored Egyptian Cotton Chino', 1590, 'Slim-tapered chino trousers crafted in garment-washed stretch twill with corozo nut buttons.'],
      ['Unstructured Linen Summer Blazer', 3150, 'Half-lined Italian linen blazer tailored with soft shoulders, patch pockets, and breathable drape.'],
      ['Heavyweight Supima Interlock Tee', 790, 'Substantial 260 GSM combed-cotton t-shirt with a structured collar that holds its shape wash after wash.'],
      ['Fine Merino Quarter-Zip Knit', 2190, 'Extra-fine 100% merino wool pullover finished with a brushed metal zip and fine-ribbed hem.'],
      ['Relaxed Pleated Wool Trousers', 2050, 'Single-pleat tailored trousers cut with a relaxed straight leg and concealed drawstring waist option.'],
      ['Brushed Oxford Button-Down Shirt', 1390, 'Classic woven oxford shirt in long-staple cotton featuring a soft roll collar and box-pleat back.'],
      ['Minimalist Suede Bomber Jacket', 4250, 'Supple split-suede blouson jacket with ribbed wool trims, two-way zipper, and satin interior lining.'],
      ['Breathable Pure Linen Resort Shirt', 1450, 'Relaxed camp-collar linen shirt pre-washed for effortless drape during warm Egyptian summers.'],
      ['Double-Faced Wool Overcoat', 4650, 'Three-button tailored overcoat crafted from rich double-faced wool with clean welt pockets.'],
      ['Knitted Open-Collar Johnny Polo', 1490, 'Fine-gauge cotton-silk knit polo offering refined texture for smart-casual occasions.'],
      ['Technical Water-Repellent Mac Coat', 3390, 'Clean single-breasted rain coat in matte bonded cotton with taped seams and concealed placket.'],
      ['Selvedge Raw-Wash Straight Denim', 1950, '13oz structured denim woven for clean fading, cut in a timeless straight-leg block.'],
      ['Textured Waffle-Knit Crewneck', 1680, 'Breathable honeycomb-knit cotton sweater ideal for cool evenings and layered styling.'],
      ['Tailored Drawstring Linen Trousers', 1520, 'Relaxed resort-tailored linen pants with crisp front creases and an internal drawcord.'],
      ['Structured Cotton Twill Chore Jacket', 2290, 'Utility-inspired French workwear jacket rendered in dense brushed twill with three patch pockets.'],
      ['Mercerized Cotton Dress Polo', 1250, 'Smooth lustrous pique polo shirt with tonal collar tipping and mother-of-pearl buttons.'],
      ['Padded Quilted Liner Vest', 1890, 'Lightweight matte-nylon gilet filled with recycled thermal insulation for sleek mid-layering.'],
      ['Cashmere-Blend Turtleneck Sweater', 2690, 'Refined roll-neck knit spun from soft wool-cashmere yarns for effortless winter tailoring.'],
      ['Crisp Poplin Formal Atelier Shirt', 1480, 'Precision-tailored dress shirt in 2-ply Egyptian cotton poplin with semi-spread collar and mitered cuffs.'],
    ],
  },
  kids: {
    prefix: 'KID',
    sizes: ['4Y', '6Y', '8Y', '10Y', '12Y'],
    images: [
      '/images/home/product-kids-knit-set.jpg',
      '/images/home/category-kids.jpg',
      '/images/home/featured-collection.jpg',
    ],
    items: [
      ['Organic Cotton Knit Lounge Set', 1290, 'Two-piece soft-knit pullover and elastic-waist jogger set crafted from 100% GOTS-certified organic cotton.'],
      ['Relaxed Linen Button-Up Shirt', 820, 'Breathable washed-linen shirt with a soft mandarin collar and rolled tab sleeves for warm days.'],
      ['Brushed Fleece Atelier Hoodie', 980, 'Cozy loopback cotton hoodie featuring a lined hood, kangaroo pocket, and durable ribbed cuffs.'],
      ['Pleated Cotton Twill Shorts', 690, 'Everyday pull-on twill shorts with an adjustable internal waistband and deep side pockets.'],
      ['Fine-Knit Cardigan Sweater', 940, 'Soft combed-cotton button cardigan designed for easy layering over tees and dresses.'],
      ['Woven Chambray Shirt Dress', 1050, 'Lightweight cotton chambray dress with gently gathered waist and wooden-tone buttons.'],
      ['Stretch Cotton Chino Trousers', 890, 'Smart-casual kids chinos built with reinforced knees and an easy adjustable waist.'],
      ['Striped Breton Long-Sleeve Tee', 620, 'Classic yarn-dyed organic cotton jersey top with soft neckline binding for all-day comfort.'],
      ['Quilted Lightweight Play Jacket', 1390, 'Water-resistant diamond-quilted jacket with snap closures and soft jersey lining.'],
      ['Ribbed Cotton Two-Piece Pajama Set', 780, 'Breathable stretch-rib sleepwear set crafted without scratchy seams or tags.'],
      ['Linen-Blend Summer Overall Set', 1120, 'Relaxed pinafore dungarees paired with a soft short-sleeve cotton tee.'],
      ['Everyday Organic Jersey Polo', 680, 'Smart short-sleeve cotton polo with a soft flat-knit collar for family occasions.'],
      ['Corduroy Overshirt Jacket', 1150, 'Fine-wale cotton corduroy shirt jacket with snap pockets and warm flannel lining.'],
      ['Soft Knit Cable Crewneck', 990, 'Timeless cable-knit sweater spun from gentle, itch-free combed cotton yarns.'],
      ['Pull-On Relaxed Linen Pants', 790, 'Airy linen-cotton trousers with an elasticated drawstring waist for effortless movement.'],
    ],
  },
  shoes: {
    prefix: 'SHO',
    sizes: ['39', '40', '41', '42', '43', '44'],
    images: [
      '/images/home/product-leather-loafer.jpg',
      '/images/home/product-suede-sneaker.jpg',
      '/images/home/promo-banner.jpg',
    ],
    items: [
      ['Handcrafted Penny Leather Loafer', 2850, 'Blake-stitched full-grain calfskin penny loafer with cushioned leather footbed and flexible rubber-injected sole.'],
      ['Minimalist Italian Suede Sneaker', 2390, 'Low-top cupsole sneaker crafted from velvety water-repellent suede with calfskin lining and tonal laces.'],
      ['Sculpted Leather Chelsea Boot', 3450, 'Sleek ankle boot in burnished full-grain leather with elasticated side gussets and stacked heel.'],
      ['Soft Nappa Slip-On Mule', 1980, 'Effortless backless leather mule featuring a softly squared toe and padded insole.'],
      ['Tassel Suede Atelier Loafer', 2950, 'Unlined suede tassel loafer engineered for sockless summer elegance and immediate step-in comfort.'],
      ['Contrast-Sole Leather Court Trainer', 2450, 'Clean monochrome court sneaker handcrafted in smooth nappa leather with an off-white Margom-style sole.'],
      ['Square-Toe Leather Slingback Heel', 2590, 'Architectural 55mm kitten-heel slingback crafted in supple calf leather with an elasticated ankle strap.'],
      ['Hand-Stitched Leather Driving Moc', 2190, 'Supple pebble-grain driving shoe finished with a flexible pebbled rubber sole and hand-sewn apron.'],
      ['Braided Leather Summer Slide', 1650, 'Hand-woven leather strap slide set on a contoured leather-wrapped footbed for resort comfort.'],
      ['Polished Derby Dress Shoe', 3150, 'Classic open-laced derby crafted from box calf leather with subtle welt detailing.'],
      ['Knit-Trim Runner Sneaker', 2290, 'Lightweight breathable mesh and suede runner built with dual-density EVA cushioning.'],
      ['Minimalist Leather Ballet Flat', 1890, 'Ultra-soft glove-leather flat with a clean almond toe and memory-foam arch support.'],
      ['Buckled Monk-Strap Leather Shoe', 3290, 'Refined single-monk dress shoe accented with a brushed gold-tone buckle and leather outsole.'],
      ['Suede Desert Chukka Boot', 2790, 'Timeless two-eyelet desert boot in rich suede set on a natural crepe rubber sole.'],
      ['Cushioned Leather Fisherman Sandal', 2150, 'Caged leather sandal with adjustable ankle buckle and supportive anatomical sole.'],
    ],
  },
  bags: {
    prefix: 'BAG',
    sizes: ['One Size'],
    images: [
      '/images/home/product-atelier-tote.jpg',
      '/images/home/featured-collection.jpg',
      '/images/home/promo-banner.jpg',
    ],
    items: [
      ['Atelier Structured Leather Tote', 3250, 'Architectural everyday tote crafted in pebbled calfskin with a 15-inch laptop sleeve and brushed gold clasp.'],
      ['Sculpted Half-Moon Crossbody', 2490, 'Curved minimalist shoulder-to-crossbody bag in smooth Italian leather with an adjustable strap.'],
      ['Canvas & Leather Weekend Duffle', 3690, 'Heavyweight water-repellent cotton canvas carryall trimmed with full-grain bridle leather handles.'],
      ['Minimalist Envelope Clutch', 1650, 'Sleek magnetic-flap evening clutch lined in suede with internal card slots and a detachable chain.'],
      ['Soft Slouchy Suede Hobo Bag', 2790, 'Supple unlined suede shoulder bag that molds naturally to the body with an internal zip pouch.'],
      ['Compact Leather Camera Crossbody', 2150, 'Dual-zip structured crossbody designed for daily essentials with subtle gold-foil branding.'],
      ['Executive Leather Laptop Briefcase', 3850, 'Refined zip-top work bag featuring padded tech compartments, luggage strap, and detachable shoulder strap.'],
      ['Woven Leather Mini Bucket Bag', 2350, 'Artisanal hand-woven leather bucket silhouette finished with a soft drawstring linen lining.'],
      ['Everyday Architectural Backpack', 3190, 'Clean-lined matte leather backpack with concealed zip pockets and ergonomic padded straps.'],
      ['East-West Leather Shoulder Bag', 2420, 'Elongated 90s-inspired shoulder baguette crafted in smooth semi-gloss calfskin.'],
      ['Structured Top-Handle Satchel', 2980, 'Timeless trapezoid top-handle bag with protective metal feet and removable crossbody strap.'],
      ['Pebbled Leather Wash & Travel Pouch', 1290, 'Water-resistant lined toiletry organizer crafted in durable pebbled leather with brass zip.'],
      ['Convertible Belt & Sling Bag', 1950, 'Compact hands-free leather sling engineered to wear across the chest or at the waist.'],
      ['Oversized Resort Canvas Shopper', 1490, 'Generous heavy-canvas market tote with leather-wrapped handles and interior snap pocket.'],
      ['Quilted Nappa Chain Shoulder Bag', 2890, 'Soft diamond-quilted lambskin bag paired with an understated antique-gold sliding chain.'],
    ],
  },
  accessories: {
    prefix: 'ACC',
    sizes: ['One Size', 'S/M', 'L/XL'],
    images: [
      '/images/home/featured-collection.jpg',
      '/images/home/product-atelier-tote.jpg',
      '/images/home/hero-campaign.jpg',
    ],
    items: [
      ['Full-Grain Leather Gold-Buckle Belt', 950, 'Vegetable-tanned Italian leather belt paired with a solid brushed-gold rectangular buckle.'],
      ['Pure Mulberry Silk Square Scarf', 1150, 'Hand-rolled 70×70cm silk twill scarf printed with FitWear neutral geometric motifs.'],
      ['Brushed Cashmere-Blend Travel Wrap', 1890, 'Generously proportioned lightweight wrap ideal for cool evenings and cabin travel.'],
      ['Handcrafted Acetate Sunglasses', 1650, 'Bio-acetate frames fitted with UV400 polarized lenses and five-barrel gold hinges.'],
      ['Slim Pebbled Leather Cardholder', 690, 'Ultra-thin four-slot card case with central folded-bill pocket and hand-painted edges.'],
      ['Woven Elastic & Leather Casual Belt', 850, 'Flexible braided cord belt finished with full-grain leather tips for a custom fit.'],
      ['Ribbed Merino Wool Beanie', 720, 'Soft turn-up cuff beanie knitted from fine Australian merino wool without itch.'],
      ['Minimalist Leather Passport Cover', 890, 'Refined travel sleeve crafted in smooth calfskin with boarding-pass and card slots.'],
      ['Cotton Twill Structured Cap', 650, 'Six-panel brushed-cotton baseball cap with tonal embroidered monogram and brass slider.'],
      ['Bifold Full-Grain Leather Wallet', 1190, 'Classic slim bifold featuring six card slots, dual bill dividers, and RFID-shielded lining.'],
      ['Fine-Knit Cashmere Blend Gloves', 780, 'Warm seamless-knit winter gloves with discreet touchscreen-compatible fingertips.'],
      ['Reversible Smooth & Pebbled Belt', 1090, 'Two-in-one dress belt with a rotating brushed-gold buckle switching between black and espresso.'],
      ['Linen-Silk Fringed Summer Scarf', 1050, 'Airy woven scarf combining cool linen texture with subtle silk sheen.'],
      ['Leather Valet & Watch Catchall Tray', 980, 'Snap-corner structured leather desk tray designed to organize watches, keys, and rings.'],
      ['Braided Leather Key Fob & Clasp', 490, 'Hand-plaited leather keychain accented with a solid matte-gold carabiner clip.'],
    ],
  },
};

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildProducts(categoryIdBySlug) {
  const products = [];
  let globalIndex = 0;

  const now = new Date();
  const discountStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const discountEnd = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  for (const [slug, config] of Object.entries(CATEGORY_CATALOG_BLUEPRINTS)) {
    const categoryId = categoryIdBySlug.get(slug);
    if (!categoryId) {
      throw new Error(`Missing category ObjectId for slug "${slug}"`);
    }

    config.items.forEach(([name, basePrice, description], itemIdx) => {
      globalIndex += 1;
      const productSlug = slugify(name);

      // Select 2 distinct colors for each product
      const colorA = PALETTE[(globalIndex * 2) % PALETTE.length];
      const colorB = PALETTE[(globalIndex * 2 + 3) % PALETTE.length];
      const productColors = [colorA, colorB];

      // Pick sizes (3 sizes for multi-size categories, 1 for One Size)
      const chosenSizes =
        config.sizes.length === 1
          ? config.sizes
          : config.sizes.slice(
              itemIdx % Math.max(1, config.sizes.length - 2),
              (itemIdx % Math.max(1, config.sizes.length - 2)) + 3,
            );

      const variants = [];
      let variantCounter = 0;

      for (const color of productColors) {
        for (const size of chosenSizes) {
          variantCounter += 1;
          const isLowStockProduct = globalIndex % 7 === 0;
          const isOutOfStockVariant =
            globalIndex % 11 === 0 && variantCounter === 2;

          let stock = 10 + ((globalIndex * 3 + variantCounter * 5) % 24);
          if (isLowStockProduct) {
            stock = 1 + (variantCounter % 3); // 1-3 units for Admin Low Stock alerts
          }
          if (isOutOfStockVariant) {
            stock = 0;
          }

          const sizePremium =
            size === 'XL' || size === 'XXL' || size === '44' ? 50 : 0;
          const skuNum = String(globalIndex).padStart(3, '0');
          const cleanSize = size.replace(/[^A-Z0-9]/gi, '').toUpperCase();

          variants.push({
            size,
            color: color.name,
            colorCode: color.code,
            price: basePrice + sizePremium,
            stock,
            sku: `FW-${config.prefix}-${skuNum}-${cleanSize}-${color.short}`,
          });
        }
      }

      // Build 2-image gallery per product using real FitWear local imagery
      const primaryImg = config.images[itemIdx % config.images.length];
      const secondaryImg = config.images[(itemIdx + 1) % config.images.length];
      const images = [
        { url: primaryImg, alt: `${name} — Front View` },
        ...(secondaryImg !== primaryImg
          ? [{ url: secondaryImg, alt: `${name} — Editorial Detail` }]
          : []),
      ];

      // Apply realistic discounts to ~30% of products
      let discount = null;
      if (globalIndex % 3 === 0) {
        const useFixed = globalIndex % 6 === 0;
        discount = {
          type: useFixed ? 'fixed' : 'percentage',
          value: useFixed
            ? Math.min(350, Math.max(100, Math.round(basePrice * 0.12)))
            : 10 + ((globalIndex % 4) * 5), // 10%, 15%, 20%, 25%
          startDate: discountStart,
          endDate: discountEnd,
          isActive: true,
        };
      }

      products.push({
        name,
        slug: productSlug,
        description,
        category: categoryId,
        images,
        variants,
        discount,
        isFeatured: globalIndex % 5 === 0,
        isActive: globalIndex % 25 !== 0, // 96 active, 4 inactive for realistic admin states
      });
    });
  }

  return products;
}

async function seedCatalog100() {
  let exitCode = 0;

  try {
    await connectDB();

    // 1. Upsert the 6 core categories
    const categoryIdBySlug = new Map();
    for (const cat of CORE_CATEGORIES) {
      const doc = await Category.findOneAndUpdate(
        { slug: cat.slug },
        {
          $set: {
            name: cat.name,
            description: cat.description,
            image: cat.image,
            sortOrder: cat.sortOrder,
            isActive: cat.isActive,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      categoryIdBySlug.set(cat.slug, doc._id);
    }

    // 2. Seed default Egyptian shipping zones if none exist
    const existingZonesCount = await ShippingZone.countDocuments();
    if (existingZonesCount === 0) {
      await ShippingZone.insertMany(DEFAULT_SHIPPING_ZONES);
      console.log(`Seeded ${DEFAULT_SHIPPING_ZONES.length} Egyptian shipping zones.`);
    }

    // 3. Upsert all 100 products cleanly
    const products = buildProducts(categoryIdBySlug);
    let insertedCount = 0;
    let updatedCount = 0;

    for (const product of products) {
      const existing = await Product.findOne({ slug: product.slug }).select('_id').lean();
      if (existing) {
        await Product.updateOne({ _id: existing._id }, { $set: product });
        updatedCount += 1;
      } else {
        await Product.create(product);
        insertedCount += 1;
      }
    }

    const totalCategories = await Category.countDocuments();
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const featuredProducts = await Product.countDocuments({ isFeatured: true });
    const discountedProducts = await Product.countDocuments({ 'discount.isActive': true });

    console.log('=== FitWear Catalog Seed Complete ===');
    console.log(`Categories in DB: ${totalCategories}`);
    console.log(`Seeded batch: ${products.length} (${insertedCount} inserted, ${updatedCount} updated)`);
    console.log(`Total Products in DB: ${totalProducts} (${activeProducts} active, ${featuredProducts} featured, ${discountedProducts} discounted)`);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(exitCode);
  }
}

seedCatalog100();
