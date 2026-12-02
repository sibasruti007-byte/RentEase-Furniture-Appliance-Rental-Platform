import { PrismaClient, Role, UnitStatus, RentalStatus, TicketStatus, DepositStatus, TaskType, TaskStatus, ClaimStatus, DisputeStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting RentEase database seeding...');

  // 1. Clean existing records (in reverse relation order)
  await prisma.dispute.deleteMany();
  await prisma.damageClaim.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.securityDeposit.deleteMany();
  await prisma.deliveryTask.deleteMany();
  await prisma.deliverySlot.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.inventoryUnit.deleteMany();
  await prisma.tenurePlan.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.serviceArea.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.address.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.city.deleteMany();

  // 2. Create Cities
  const bengaluru = await prisma.city.create({
    data: { name: 'Bengaluru', state: 'Karnataka', active: true },
  });
  const mumbai = await prisma.city.create({
    data: { name: 'Mumbai', state: 'Maharashtra', active: true },
  });
  const delhi = await prisma.city.create({
    data: { name: 'Delhi NCR', state: 'Delhi', active: true },
  });

  // 3. Service Areas (Pincodes)
  const pinCodes = [
    // Bengaluru
    { cityId: bengaluru.id, pincode: '560034', areaName: 'Koramangala' },
    { cityId: bengaluru.id, pincode: '560001', areaName: 'MG Road / Indiranagar' },
    { cityId: bengaluru.id, pincode: '560102', areaName: 'HSR Layout' },
    { cityId: bengaluru.id, pincode: '560068', areaName: 'Electronic City' },
    { cityId: bengaluru.id, pincode: '560066', areaName: 'Whitefield' },
    // Mumbai
    { cityId: mumbai.id, pincode: '400001', areaName: 'Fort / South Mumbai' },
    { cityId: mumbai.id, pincode: '400050', areaName: 'Bandra West' },
    { cityId: mumbai.id, pincode: '400076', areaName: 'Powai / Hiranandani' },
    { cityId: mumbai.id, pincode: '400053', areaName: 'Andheri West' },
    // Delhi NCR
    { cityId: delhi.id, pincode: '110001', areaName: 'Connaught Place' },
    { cityId: delhi.id, pincode: '122001', areaName: 'Gurugram Cyber Hub' },
    { cityId: delhi.id, pincode: '201301', areaName: 'Noida Sector 18' },
  ];

  for (const pa of pinCodes) {
    await prisma.serviceArea.create({ data: pa });
  }

  // 4. Users & Credentials
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const customerUser = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'customer@rentease.in',
      phone: '+919876543210',
      password: passwordHash,
      role: Role.CUSTOMER,
      addresses: {
        create: [
          {
            name: 'Aarav Sharma',
            phone: '+919876543210',
            line1: 'Flat 402, Green Glen Layout, Bellandur',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560102',
            isDefault: true,
          },
          {
            name: 'Aarav Sharma (Office)',
            phone: '+919876543210',
            line1: '9th Floor, Manyata Tech Park',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560034',
            isDefault: false,
          },
        ],
      },
    },
    include: { addresses: true },
  });

  const vendorUser = await prisma.user.create({
    data: {
      name: 'Rajesh Urban Living Solutions',
      email: 'vendor@rentease.in',
      phone: '+919876543211',
      password: passwordHash,
      role: Role.VENDOR,
      vendorProfile: {
        create: {
          businessName: 'Urban Craft Furniture & Rentals',
          gstin: '29ABCDE1234F1Z5',
          cityId: bengaluru.id,
          verified: true,
        },
      },
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      name: 'RentEase Master Admin',
      email: 'admin@rentease.in',
      phone: '+919876543212',
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  // Additional mock customers for analytics retention calculation
  const customer2 = await prisma.user.create({
    data: {
      name: 'Priya Patel',
      email: 'priya@gmail.com',
      phone: '+919876543215',
      password: passwordHash,
      role: Role.CUSTOMER,
      addresses: {
        create: {
          name: 'Priya Patel',
          phone: '+919876543215',
          line1: 'Flat 12B, Sea View Tower, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
          isDefault: true,
        },
      },
    },
    include: { addresses: true },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: 'Rohan Verma',
      email: 'rohan.v@gmail.com',
      phone: '+919876543216',
      password: passwordHash,
      role: Role.CUSTOMER,
      addresses: {
        create: {
          name: 'Rohan Verma',
          phone: '+919876543216',
          line1: 'Tower 4, Golf Course Road, DLF Phase 5',
          city: 'Delhi NCR',
          state: 'Delhi',
          pincode: '122001',
          isDefault: true,
        },
      },
    },
    include: { addresses: true },
  });

  // 5. Categories
  const categoriesData = [
    { name: 'Beds & Mattresses', slug: 'beds-mattresses', type: 'FURNITURE', icon: 'Bed' },
    { name: 'Sofas & Seating', slug: 'sofas-seating', type: 'FURNITURE', icon: 'Armchair' },
    { name: 'Study & Workstations', slug: 'study-workstations', type: 'FURNITURE', icon: 'Laptop' },
    { name: 'Dining & Kitchen Furniture', slug: 'dining-furniture', type: 'FURNITURE', icon: 'Utensils' },
    { name: 'Wardrobes & Storage', slug: 'wardrobes-storage', type: 'FURNITURE', icon: 'Archive' },
    { name: 'Refrigerators', slug: 'refrigerators', type: 'APPLIANCE', icon: 'Refrigerator' },
    { name: 'Washing Machines', slug: 'washing-machines', type: 'APPLIANCE', icon: 'Waves' },
    { name: 'Smart TVs & Entertainment', slug: 'televisions', type: 'APPLIANCE', icon: 'Tv' },
    { name: 'Air Conditioners & Coolers', slug: 'air-conditioners', type: 'APPLIANCE', icon: 'Wind' },
    { name: 'Microwaves & Kitchen Appliances', slug: 'kitchen-appliances', type: 'APPLIANCE', icon: 'Microwave' },
  ];

  const categories: Record<string, any> = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.category.create({ data: cat });
  }

  // 6. Products Catalog (40+ products)
  const productsCatalog = [
    // Beds & Mattresses (5)
    {
      name: 'Solid Sheesham Wood Queen Bed with Storage',
      slug: 'queen-wood-bed-storage',
      categorySlug: 'beds-mattresses',
      monthlyRent: 849,
      securityDeposit: 1500,
      description: 'Handcrafted solid Sheesham wood queen-size bed with smooth hydraulic box storage and headboard shelving.',
      material: 'Solid Sheesham Wood',
      dimensions: '78 x 62 x 36 inches',
      images: [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Single Engineered Wood Bed with Orthopedic Foam Mattress',
      slug: 'single-wood-bed-mattress',
      categorySlug: 'beds-mattresses',
      monthlyRent: 499,
      securityDeposit: 999,
      description: 'Ideal compact single bed designed for students and bachelor studios. Includes medium-firm memory foam mattress.',
      material: 'Engineered Wood + High-Density Foam',
      dimensions: '75 x 36 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'King Size Upholstered Platform Bed',
      slug: 'king-upholstered-platform-bed',
      categorySlug: 'beds-mattresses',
      monthlyRent: 1199,
      securityDeposit: 2200,
      description: 'Luxurious king bed with tufted velvet fabric headboard and reinforced solid metal slat foundation.',
      material: 'Velvet Fabric + Solid Hardwood',
      dimensions: '82 x 74 x 42 inches',
      images: [
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Dual Comfort 6-Inch Queen Spring Mattress',
      slug: 'dual-comfort-queen-mattress',
      categorySlug: 'beds-mattresses',
      monthlyRent: 399,
      securityDeposit: 750,
      description: 'Reversible orthopedic mattress featuring firm support on one side and plush memory foam on the other.',
      material: 'Pocket Springs & Memory Foam',
      dimensions: '78 x 60 x 6 inches',
      images: [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Bunk Bed with Sturdy Steel Frame & Safety Rails',
      slug: 'steel-frame-bunk-bed',
      categorySlug: 'beds-mattresses',
      monthlyRent: 899,
      securityDeposit: 1600,
      description: 'Heavy gauge steel twin-over-twin bunk bed with integrated ladders. Excellent for roommates sharing an apartment.',
      material: 'Powder-Coated Steel',
      dimensions: '78 x 40 x 65 inches',
      images: [
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Sofas & Seating (5)
    {
      name: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
      slug: 'nordic-3-seater-sofa-blue',
      categorySlug: 'sofas-seating',
      monthlyRent: 949,
      securityDeposit: 1800,
      description: 'Scandinavian minimalist 3-seater sofa with high resilience foam cushions and solid oak tapered legs.',
      material: 'Premium Linen Blend & Oak Wood',
      dimensions: '80 x 34 x 32 inches',
      images: [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'L-Shaped Sectional Corner Sofa (Left Aligned)',
      slug: 'l-shaped-sectional-sofa',
      categorySlug: 'sofas-seating',
      monthlyRent: 1599,
      securityDeposit: 3000,
      description: 'Spacious 5-seater corner sectional with extra wide chaise lounge, spill-resistant upholstery, and removable covers.',
      material: 'Stain-Resistant Polyester & Solid Pine',
      dimensions: '104 x 64 x 35 inches',
      images: [
        'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Ergonomic Mid-Century Accent Armchair with Ottoman',
      slug: 'mid-century-accent-armchair',
      categorySlug: 'sofas-seating',
      monthlyRent: 549,
      securityDeposit: 1000,
      description: 'Iconic wingback lounge chair with matching footrest ottoman. Perfect reading nook companion.',
      material: 'Bouclé Fabric & Walnut Wood',
      dimensions: '32 x 30 x 38 inches',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Sofa Cum Bed with Smooth Pullout Mechanism',
      slug: 'convertible-sofa-cum-bed',
      categorySlug: 'sofas-seating',
      monthlyRent: 849,
      securityDeposit: 1500,
      description: 'Space-saving 2-seater sofa that seamlessly converts into a comfortable double bed in seconds.',
      material: 'Microfiber & Metal Frame',
      dimensions: '60 x 36 x 34 inches',
      images: [
        'https://images.unsplash.com/photo-1512295767273-ac109ac3acfa?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Modern 2-Seater Compact Loveseat Sofa',
      slug: 'compact-2-seater-loveseat',
      categorySlug: 'sofas-seating',
      monthlyRent: 699,
      securityDeposit: 1200,
      description: 'Designed specifically for cozy 1BHKs and compact living spaces with comfortable deep cushioning.',
      material: 'Textured Weave Fabric',
      dimensions: '56 x 32 x 33 inches',
      images: [
        'https://images.unsplash.com/photo-1573866926487-a1865558a9cf?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Study & Workstations (4)
    {
      name: 'Ergonomic High-Back Mesh Executive Office Chair',
      slug: 'ergonomic-mesh-office-chair',
      categorySlug: 'study-workstations',
      monthlyRent: 449,
      securityDeposit: 800,
      description: 'Class-4 gas lift ergonomic chair with adjustable 3D armrests, dynamic lumbar support, and breathable Korean mesh.',
      material: 'Reinforced Nylon & Breathable Mesh',
      dimensions: '26 x 26 x 48 inches',
      images: [
        'https://images.unsplash.com/photo-1589384267710-7a170981ca78?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Motorized Dual-Motor Height Adjustable Standing Desk',
      slug: 'motorized-standing-desk',
      categorySlug: 'study-workstations',
      monthlyRent: 899,
      securityDeposit: 1800,
      description: 'Electric standing desk with 4 memory presets, whisper-quiet dual motors, and integrated cable management tray.',
      material: 'Industrial Steel & Walnut Top',
      dimensions: '55 x 28 x (28-48) inches',
      images: [
        'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Minimalist Student Study Desk with Bookshelf',
      slug: 'student-study-desk-bookshelf',
      categorySlug: 'study-workstations',
      monthlyRent: 349,
      securityDeposit: 600,
      description: 'Compact study table with built-in side open shelves for textbooks, laptop charger, and stationery.',
      material: 'Pre-laminated Particle Board',
      dimensions: '42 x 20 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'L-Shaped Corner Workstation Desk',
      slug: 'corner-l-shaped-workstation',
      categorySlug: 'study-workstations',
      monthlyRent: 649,
      securityDeposit: 1200,
      description: 'Spacious corner desk providing dual monitor space and dedicated printer corner for remote software engineers.',
      material: 'Engineered Wood & Steel Base',
      dimensions: '59 x 55 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Dining & Kitchen Furniture (4)
    {
      name: 'Solid Teak 4-Seater Dining Table with Chairs',
      slug: 'solid-teak-4-seater-dining-set',
      categorySlug: 'dining-furniture',
      monthlyRent: 899,
      securityDeposit: 1600,
      description: 'Timeless solid teak dining table with 4 cushioned ergonomic chairs finished in natural honey matte polish.',
      material: 'Solid Teak Wood',
      dimensions: '48 x 36 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Modern 6-Seater Marble Finish Dining Set',
      slug: 'modern-6-seater-marble-dining-set',
      categorySlug: 'dining-furniture',
      monthlyRent: 1399,
      securityDeposit: 2500,
      description: 'Elegant white marble texture dining table accompanied by 6 velvet upholstered dining chairs with gold leg accents.',
      material: 'Faux Marble Top & Gold Metal Frame',
      dimensions: '63 x 36 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Foldable Space-Saver 2-Seater Dining Breakfast Table',
      slug: 'foldable-breakfast-table-2-seater',
      categorySlug: 'dining-furniture',
      monthlyRent: 399,
      securityDeposit: 700,
      description: 'Drop-leaf folding wall-adjacent dining table with 2 matching stackable wooden stools.',
      material: 'Engineered Wood',
      dimensions: '32 x 24 x 30 inches',
      images: [
        'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Industrial Rolling Kitchen Bar Island Trolley',
      slug: 'rolling-kitchen-island-trolley',
      categorySlug: 'dining-furniture',
      monthlyRent: 329,
      securityDeposit: 600,
      description: 'Lockable castor wheel kitchen cart with wooden butcher block top, wine rack, and towel rail.',
      material: 'Rubberwood & Steel Frame',
      dimensions: '36 x 20 x 35 inches',
      images: [
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Wardrobes & Storage (4)
    {
      name: '3-Door Engineered Wood Wardrobe with Mirror & Drawers',
      slug: '3-door-wood-wardrobe-mirror',
      categorySlug: 'wardrobes-storage',
      monthlyRent: 799,
      securityDeposit: 1500,
      description: 'Spacious wardrobe featuring full length mirror, internal security locker, hanging rod, and deep shelving.',
      material: 'High-Density Engineered Wood',
      dimensions: '48 x 20 x 75 inches',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '2-Door Minimalist Wardrobe with Lock',
      slug: '2-door-minimalist-wardrobe',
      categorySlug: 'wardrobes-storage',
      monthlyRent: 549,
      securityDeposit: 1000,
      description: 'Sleek two-door wardrobe optimal for guest bedrooms and student shared flats.',
      material: 'Engineered Wood Walnut Finish',
      dimensions: '32 x 19 x 72 inches',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '5-Tier Multipurpose Wooden Bookshelf & Display Rack',
      slug: '5-tier-bookshelf-display-rack',
      categorySlug: 'wardrobes-storage',
      monthlyRent: 299,
      securityDeposit: 500,
      description: 'Modern open bookshelf for books, indoor plants, collectibles, and room dividers.',
      material: 'MDF & Metal Supports',
      dimensions: '30 x 14 x 68 inches',
      images: [
        'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Contemporary TV Entertainment Unit with Storage Cabinets',
      slug: 'contemporary-tv-entertainment-unit',
      categorySlug: 'wardrobes-storage',
      monthlyRent: 499,
      securityDeposit: 900,
      description: 'Accommodates TVs up to 65 inches with open media console bays and two concealed push-to-open cabinets.',
      material: 'Matte Finish Engineered Wood',
      dimensions: '60 x 16 x 20 inches',
      images: [
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Refrigerators (5)
    {
      name: 'Single Door 190L 4-Star Inverter Refrigerator (Samsung/LG)',
      slug: 'single-door-190l-refrigerator',
      categorySlug: 'refrigerators',
      monthlyRent: 699,
      securityDeposit: 1400,
      description: 'Direct cool single door refrigerator with smart inverter technology, toughened glass shelves, and anti-bacterial gasket.',
      powerRating: '4 Star BEE Rating',
      dimensions: '53 x 60 x 122 cm',
      images: [
        'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Double Door Frost Free 260L 3-Star Smart Fridge',
      slug: 'double-door-260l-frost-free-fridge',
      categorySlug: 'refrigerators',
      monthlyRent: 1049,
      securityDeposit: 2000,
      description: 'Frost-free double door refrigerator with convertible zone, multi-air flow system, and digital inverter compressor.',
      powerRating: '3 Star BEE Rating',
      dimensions: '58 x 67 x 155 cm',
      images: [
        'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Compact 50L Mini Bar Refrigerator',
      slug: 'compact-50l-mini-bar-fridge',
      categorySlug: 'refrigerators',
      monthlyRent: 399,
      securityDeposit: 750,
      description: 'Ultra-portable compact refrigerator with small freezer zone. Perfect for bedroom beverage cooling or dorm rooms.',
      powerRating: 'Energy Efficient A+',
      dimensions: '44 x 47 x 50 cm',
      images: [
        'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Side-by-Side 570L Premium Smart Inverter Refrigerator',
      slug: 'side-by-side-570l-refrigerator',
      categorySlug: 'refrigerators',
      monthlyRent: 2199,
      securityDeposit: 4500,
      description: 'Flagship side-by-side French door refrigerator with external LED touch control and dual cycle rapid cooling.',
      powerRating: 'Smart Inverter High Efficiency',
      dimensions: '91 x 70 x 178 cm',
      images: [
        'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Double Door Convertible 340L Smart Refrigerator',
      slug: 'double-door-convertible-340l-fridge',
      categorySlug: 'refrigerators',
      monthlyRent: 1349,
      securityDeposit: 2500,
      description: '5-in-1 convertible refrigerator with extra deep bottle guard and deodorizing carbon filter.',
      powerRating: '3 Star BEE Rating',
      dimensions: '60 x 68 x 168 cm',
      images: [
        'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Washing Machines (4)
    {
      name: 'Fully Automatic Top Load 6.5 Kg Washing Machine',
      slug: 'top-load-6-5kg-washing-machine',
      categorySlug: 'washing-machines',
      monthlyRent: 749,
      securityDeposit: 1500,
      description: 'Effortless top load automatic washer with stainless steel drum, fuzzy logic control, and 8 wash programs.',
      powerRating: '5 Star BEE Rating',
      dimensions: '54 x 54 x 87 cm',
      images: [
        'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Front Load 7.0 Kg Inverter Heater Washer (IFB/Bosch)',
      slug: 'front-load-7kg-inverter-washer',
      categorySlug: 'washing-machines',
      monthlyRent: 1149,
      securityDeposit: 2200,
      description: 'Front load washer with built-in steam wash heater, 1200 RPM spin speed, and silent BLDC motor.',
      powerRating: '5 Star BEE Rating',
      dimensions: '60 x 55 x 85 cm',
      images: [
        'https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Semi-Automatic 7.5 Kg Heavy Duty Twin Tub Washer',
      slug: 'semi-automatic-7-5kg-washer',
      categorySlug: 'washing-machines',
      monthlyRent: 499,
      securityDeposit: 900,
      description: 'Budget-friendly dual-tub washer with powerful roller jet pulsator and high-speed spin drying.',
      powerRating: '5 Star Energy Saver',
      dimensions: '79 x 47 x 97 cm',
      images: [
        'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Front Load Washer Dryer Combo 8.0 Kg / 5.0 Kg',
      slug: 'front-load-washer-dryer-combo',
      categorySlug: 'washing-machines',
      monthlyRent: 1699,
      securityDeposit: 3200,
      description: 'Complete 100% dry wash solution in a single unit. Ideal for monsoon seasons in Mumbai & Bengaluru.',
      powerRating: 'Inverter EcoBubble 5 Star',
      dimensions: '60 x 60 x 85 cm',
      images: [
        'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Smart TVs & Entertainment (4)
    {
      name: '43-Inch 4K Ultra HD Smart Google TV (Dolby Atmos)',
      slug: '43-inch-4k-uhd-smart-google-tv',
      categorySlug: 'televisions',
      monthlyRent: 999,
      securityDeposit: 2000,
      description: 'Frameless 4K UHD smart TV with Dolby Vision, HDR10+, built-in Chromecast, and voice remote control.',
      powerRating: '4 Star BEE Rating',
      dimensions: '96 x 8 x 56 cm',
      images: [
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '55-Inch 4K UHD QLED Cinema Smart TV',
      slug: '55-inch-4k-qled-smart-tv',
      categorySlug: 'televisions',
      monthlyRent: 1549,
      securityDeposit: 3000,
      description: 'Stunning Quantum Dot display with 1 billion colors, MEMC gaming mode, and 30W stereo speakers.',
      powerRating: 'Energy Certified',
      dimensions: '123 x 7 x 71 cm',
      images: [
        'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '32-Inch HD Ready Smart Android TV',
      slug: '32-inch-hd-smart-android-tv',
      categorySlug: 'televisions',
      monthlyRent: 599,
      securityDeposit: 1100,
      description: 'Compact bedroom television with Netflix, Prime Video, YouTube pre-installed, and dual HDMI ports.',
      powerRating: '5 Star BEE Rating',
      dimensions: '73 x 8 x 43 cm',
      images: [
        'https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '2.1 Channel 160W Bluetooth Soundbar with Wireless Subwoofer',
      slug: 'bluetooth-soundbar-wireless-subwoofer',
      categorySlug: 'televisions',
      monthlyRent: 399,
      securityDeposit: 750,
      description: 'Deep cinematic bass for movies and music with HDMI ARC, optical input, and Bluetooth 5.3 connectivity.',
      powerRating: '160W RMS Peak',
      dimensions: '80 x 7 x 7 cm',
      images: [
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Air Conditioners & Coolers (4)
    {
      name: '1.5 Ton 3-Star Dual Inverter Split AC (Copper Condenser)',
      slug: '1-5-ton-inverter-split-ac',
      categorySlug: 'air-conditioners',
      monthlyRent: 1699,
      securityDeposit: 3500,
      description: 'High efficiency cooling designed for Indian summers up to 52°C. Includes 4-in-1 convertible modes and antibacterial filter.',
      powerRating: '3 Star BEE Inverter',
      dimensions: 'Indoor: 85 x 21 x 29 cm',
      images: [
        'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '1.0 Ton 5-Star Smart Inverter Split AC with WiFi',
      slug: '1-ton-5-star-inverter-split-ac',
      categorySlug: 'air-conditioners',
      monthlyRent: 1449,
      securityDeposit: 3000,
      description: 'Whisper-quiet AC suited for bedrooms up to 120 sq ft with mobile app control and scheduled sleep timers.',
      powerRating: '5 Star BEE Inverter',
      dimensions: 'Indoor: 80 x 20 x 28 cm',
      images: [
        'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '70L Desert Air Cooler with Honeycomb Cooling Pads',
      slug: '70l-desert-air-cooler',
      categorySlug: 'air-conditioners',
      monthlyRent: 549,
      securityDeposit: 1000,
      description: 'Heavy airflow desert cooler with multi-directional wheels, ice chamber, and inverter compatibility.',
      powerRating: 'Low Power 190W',
      dimensions: '65 x 50 x 115 cm',
      images: [
        'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '35L Personal Tower Room Air Cooler',
      slug: '35l-personal-tower-cooler',
      categorySlug: 'air-conditioners',
      monthlyRent: 399,
      securityDeposit: 750,
      description: 'Slim vertical tower design fitting tight spaces with dust filter and silent blower technology.',
      powerRating: '140W Energy Saver',
      dimensions: '35 x 35 x 90 cm',
      images: [
        'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80',
      ],
    },

    // Microwaves & Kitchen Appliances (4)
    {
      name: '28L Convection Microwave Oven with Auto-Cook Menu',
      slug: '28l-convection-microwave-oven',
      categorySlug: 'kitchen-appliances',
      monthlyRent: 549,
      securityDeposit: 1100,
      description: 'All-in-one convection microwave for baking, grilling, reheating, and defrosting with ceramic enamel cavity.',
      powerRating: '900W Microwave / 1500W Grill',
      dimensions: '51 x 47 x 31 cm',
      images: [
        'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: '20L Solo Microwave Oven for Quick Reheating',
      slug: '20l-solo-microwave-oven',
      categorySlug: 'kitchen-appliances',
      monthlyRent: 349,
      securityDeposit: 700,
      description: 'Straightforward dial-knob solo microwave oven for busy working professionals to reheat meals in minutes.',
      powerRating: '700W Power',
      dimensions: '44 x 33 x 26 cm',
      images: [
        'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'RO + UV + Mineralizer Multi-Stage Water Purifier',
      slug: 'ro-uv-water-purifier-8l',
      categorySlug: 'kitchen-appliances',
      monthlyRent: 499,
      securityDeposit: 1000,
      description: '8-litre storage purifier purifying borewell and tanker water up to 2000 TDS with free filter maintenance included.',
      powerRating: '60W Electric Purifier',
      dimensions: '36 x 28 x 49 cm',
      images: [
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      name: 'Digital Air Fryer 4.2L Rapid Air Technology',
      slug: 'digital-air-fryer-4-2l',
      categorySlug: 'kitchen-appliances',
      monthlyRent: 349,
      securityDeposit: 650,
      description: 'Healthy guilt-free frying with 90% less oil. Touchscreen temperature and timer controls with non-stick basket.',
      powerRating: '1400W Rapid Heating',
      dimensions: '28 x 28 x 33 cm',
      images: [
        'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
      ],
    },
  ];

  console.log(`Creating ${productsCatalog.length} products with tenure plans & inventory units...`);

  const createdProducts = [];
  const allInventoryUnits: any[] = [];

  for (let i = 0; i < productsCatalog.length; i++) {
    const item = productsCatalog[i];
    const category = categories[item.categorySlug];

    const product = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        categoryId: category.id,
        monthlyRent: item.monthlyRent,
        securityDeposit: item.securityDeposit,
        material: item.material || null,
        dimensions: item.dimensions || null,
        powerRating: item.powerRating || null,
        images: item.images,
        featured: i % 4 === 0, // Mark every 4th as featured
        active: true,
        tenures: {
          create: [
            { months: 3, monthlyRent: Math.round(item.monthlyRent * 1.25), discountPercent: 0 },
            { months: 6, monthlyRent: Math.round(item.monthlyRent * 1.1), discountPercent: 12 },
            { months: 12, monthlyRent: item.monthlyRent, discountPercent: 25 },
          ],
        },
      },
      include: { tenures: true },
    });

    createdProducts.push(product);

    // Create 4-6 inventory units per product distributed across Bengaluru, Mumbai, Delhi
    const unitConfigs = [
      { cityId: bengaluru.id, status: UnitStatus.AVAILABLE, cond: 'EXCELLENT' },
      { cityId: bengaluru.id, status: UnitStatus.AVAILABLE, cond: 'NEW' },
      { cityId: mumbai.id, status: UnitStatus.AVAILABLE, cond: 'EXCELLENT' },
      { cityId: mumbai.id, status: UnitStatus.AVAILABLE, cond: 'GOOD' },
      { cityId: delhi.id, status: UnitStatus.AVAILABLE, cond: 'NEW' },
      { cityId: bengaluru.id, status: UnitStatus.RENTED, cond: 'GOOD' },
    ];

    for (let u = 0; u < unitConfigs.length; u++) {
      const cfg = unitConfigs[u];
      const serialNo = `SN-${product.slug.substring(0, 8).toUpperCase()}-${cfg.cityId.substring(0, 3).toUpperCase()}-${u + 101}`;
      const unit = await prisma.inventoryUnit.create({
        data: {
          productId: product.id,
          cityId: cfg.cityId,
          serialNo,
          status: cfg.status,
          condition: cfg.cond,
          locationNotes: `Warehouse Zone ${String.fromCharCode(65 + u % 3)}-Bay ${u + 1}`,
        },
      });
      allInventoryUnits.push(unit);
    }
  }

  // 7. Delivery Slots
  const now = new Date();
  const deliverySlots = [];
  for (let d = 1; d <= 7; d++) {
    const slotDate = new Date(now);
    slotDate.setDate(now.getDate() + d);

    const morningSlot = await prisma.deliverySlot.create({
      data: {
        date: slotDate,
        timeWindow: '10:00 AM - 01:00 PM',
        capacity: 8,
        bookedCount: 2,
        active: true,
      },
    });

    const afternoonSlot = await prisma.deliverySlot.create({
      data: {
        date: slotDate,
        timeWindow: '02:00 PM - 06:00 PM',
        capacity: 8,
        bookedCount: 1,
        active: true,
      },
    });

    deliverySlots.push(morningSlot, afternoonSlot);
  }

  // 8. Sample Customer Rentals & Orders
  // Rental 1: Active rental for Aarav Sharma (Solid Wood Queen Bed)
  const bedProduct = createdProducts.find(p => p.slug === 'queen-wood-bed-storage')!;
  const rentedBedUnit = allInventoryUnits.find(u => u.productId === bedProduct.id && u.status === UnitStatus.RENTED)!;

  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-1001',
      userId: customerUser.id,
      totalAmount: 2349, // 849 rent + 1500 deposit
      rentAmount: 849,
      depositAmount: 1500,
      deliveryFee: 0,
      taxAmount: 153, // 18% GST on rent
      status: 'CONFIRMED',
      paymentRef: 'pay_rzp_test_1001',
      addressId: customerUser.addresses[0].id,
      deliverySlotId: deliverySlots[0].id,
      items: {
        create: {
          productId: bedProduct.id,
          tenureMonths: 12,
          monthlyRent: 849,
          securityDeposit: 1500,
          quantity: 1,
        },
      },
    },
  });

  const rentalStartDate = new Date(now);
  rentalStartDate.setMonth(now.getMonth() - 2);
  const rentalEndDate = new Date(rentalStartDate);
  rentalEndDate.setMonth(rentalStartDate.getMonth() + 12);

  const activeRental = await prisma.rental.create({
    data: {
      rentalNumber: 'RNT-2026-5001',
      userId: customerUser.id,
      orderId: order1.id,
      unitId: rentedBedUnit.id,
      tenureMonths: 12,
      monthlyRent: 849,
      depositAmount: 1500,
      startDate: rentalStartDate,
      endDate: rentalEndDate,
      status: RentalStatus.ACTIVE,
      depositStatus: DepositStatus.HELD,
      securityDeposit: {
        create: {
          amount: 1500,
          status: DepositStatus.HELD,
        },
      },
    },
  });

  // Maintenance ticket on active rental
  const maintenanceTicket = await prisma.maintenanceRequest.create({
    data: {
      ticketNumber: 'TKT-2026-8001',
      rentalId: activeRental.id,
      issue: 'Hydraulic lift cylinder stiff on right side of bed',
      description: 'Right hydraulic hinge requires lubrication or realignment.',
      priority: 'MEDIUM',
      status: TicketStatus.IN_PROGRESS,
    },
  });

  // Rental 2: Active rental for fridge
  const fridgeProduct = createdProducts.find(p => p.slug === 'double-door-260l-frost-free-fridge')!;
  const availableFridgeUnit = allInventoryUnits.find(u => u.productId === fridgeProduct.id && u.cityId === bengaluru.id)!;
  await prisma.inventoryUnit.update({
    where: { id: availableFridgeUnit.id },
    data: { status: UnitStatus.RENTED },
  });

  const rental2StartDate = new Date(now);
  rental2StartDate.setMonth(now.getMonth() - 5);
  const rental2EndDate = new Date(rental2StartDate);
  rental2EndDate.setMonth(rental2StartDate.getMonth() + 6); // Ending in 1 month!

  const activeRental2 = await prisma.rental.create({
    data: {
      rentalNumber: 'RNT-2026-5002',
      userId: customerUser.id,
      unitId: availableFridgeUnit.id,
      tenureMonths: 6,
      monthlyRent: 1154,
      depositAmount: 2000,
      startDate: rental2StartDate,
      endDate: rental2EndDate,
      status: RentalStatus.ACTIVE,
      depositStatus: DepositStatus.HELD,
      securityDeposit: {
        create: {
          amount: 2000,
          status: DepositStatus.HELD,
        },
      },
    },
  });

  // Rental 3: Closed rental with deposit refunded (for historical & analytics retention KPI)
  const sofaProduct = createdProducts.find(p => p.slug === 'nordic-3-seater-sofa-blue')!;
  const sofaUnit = allInventoryUnits.find(u => u.productId === sofaProduct.id && u.cityId === bengaluru.id)!;
  
  const pastStartDate = new Date(now);
  pastStartDate.setMonth(now.getMonth() - 14);
  const pastEndDate = new Date(now);
  pastEndDate.setMonth(now.getMonth() - 2);

  const closedRental = await prisma.rental.create({
    data: {
      rentalNumber: 'RNT-2025-4001',
      userId: customerUser.id,
      unitId: sofaUnit.id,
      tenureMonths: 12,
      monthlyRent: 949,
      depositAmount: 1800,
      startDate: pastStartDate,
      endDate: pastEndDate,
      status: RentalStatus.CLOSED,
      depositStatus: DepositStatus.REFUNDED,
      securityDeposit: {
        create: {
          amount: 1800,
          status: DepositStatus.REFUNDED,
          refundRef: 'ref_rzp_mock_refund_8901',
          refundedAt: pastEndDate,
        },
      },
    },
  });

  // Rental 4 for customer 2 (Priya in Mumbai)
  const washerProduct = createdProducts.find(p => p.slug === 'top-load-6-5kg-washing-machine')!;
  const washerUnit = allInventoryUnits.find(u => u.productId === washerProduct.id && u.cityId === mumbai.id)!;
  await prisma.inventoryUnit.update({
    where: { id: washerUnit.id },
    data: { status: UnitStatus.RENTED },
  });

  await prisma.rental.create({
    data: {
      rentalNumber: 'RNT-2026-5003',
      userId: customer2.id,
      unitId: washerUnit.id,
      tenureMonths: 6,
      monthlyRent: 824,
      depositAmount: 1500,
      startDate: new Date(now.getTime() - 30 * 24 * 3600 * 1000),
      endDate: new Date(now.getTime() + 150 * 24 * 3600 * 1000),
      status: RentalStatus.ACTIVE,
      depositStatus: DepositStatus.HELD,
    },
  });

  // Resolved Maintenance Request (for analytics avg resolution time KPI)
  const resolvedTicketCreatedAt = new Date(now.getTime() - 20 * 24 * 3600 * 1000);
  const resolvedTicketResolvedAt = new Date(resolvedTicketCreatedAt.getTime() + 18 * 3600 * 1000); // 18 hrs later

  await prisma.maintenanceRequest.create({
    data: {
      ticketNumber: 'TKT-2026-7990',
      rentalId: closedRental.id,
      issue: 'Cushion zipper replacement',
      description: 'Corner zipper required sewing and lubrication.',
      priority: 'LOW',
      status: TicketStatus.RESOLVED,
      createdAt: resolvedTicketCreatedAt,
      resolvedAt: resolvedTicketResolvedAt,
      resolutionNotes: 'Technician visited and replaced zipper slider. Tested clean.',
    },
  });

  // Damage claim and dispute example
  const claim = await prisma.damageClaim.create({
    data: {
      rentalId: closedRental.id,
      unitId: sofaUnit.id,
      description: 'Minor coffee spill stain on left armrest fabric.',
      estimatedCost: 350,
      deductedAmount: 350,
      status: ClaimStatus.RESOLVED,
      resolvedAt: pastEndDate,
    },
  });

  // Delivery task for upcoming rental setup
  await prisma.deliveryTask.create({
    data: {
      taskType: TaskType.DELIVERY,
      status: TaskStatus.ASSIGNED,
      rentalId: activeRental.id,
      unitId: rentedBedUnit.id,
      addressId: customerUser.addresses[0].id,
      slotId: deliverySlots[0].id,
      scheduledDate: deliverySlots[0].date,
      notes: 'Customer requested calling 30 mins before arrival.',
    },
  });

  console.log('✅ RentEase database seeding completed successfully!');
  console.log(`- Cities: 3 (Bengaluru, Mumbai, Delhi NCR)`);
  console.log(`- Categories: ${categoriesData.length}`);
  console.log(`- Products: ${createdProducts.length}`);
  console.log(`- Inventory Units: ${allInventoryUnits.length}`);
  console.log(`- Sample Users:`);
  console.log(`  * Customer: customer@rentease.in / Password123!`);
  console.log(`  * Vendor:   vendor@rentease.in / Password123!`);
  console.log(`  * Admin:    admin@rentease.in / Password123!`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
