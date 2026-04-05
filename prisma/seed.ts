/**
 * Prisma seed script — Nike Store sample data
 *
 * Populates the database with realistic Nike shoe products, categories,
 * variants, and images so the storefront has data to display.
 *
 * Idempotent: uses upsert / skipDuplicates so it is safe to run multiple times.
 *
 * Run:
 *   npx prisma db seed
 *   # or directly:
 *   npx tsx prisma/seed.ts
 */

import { loadEnvConfig } from "@next/env";
import { resolve } from "path";

// Load .env / .env.local before anything else
loadEnvConfig(resolve(process.cwd()));

import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("❌  DATABASE_URL is not set.");
  process.exit(1);
}

const adapter = new PrismaMariaDb(DATABASE_URL);
const prisma = new PrismaClient({ adapter });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const now = new Date();

/** Nike product image URLs from Unsplash (free, no auth required) */
const IMAGES = {
  airMax90: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
  ],
  airForce1: [
    "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
  ],
  airJordan1: [
    "https://images.unsplash.com/photo-1556906781-9a412961d28e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1584735175315-9d5df23be620?auto=format&fit=crop&w=800&q=80",
  ],
  reactInfinity: [
    "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80",
  ],
  pegasus: [
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=800&q=80",
  ],
  lebron: [
    "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80",
  ],
  kyrie: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80",
  ],
  freeRun: [
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80",
  ],
  blazer: [
    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=800&q=80",
  ],
  cortez: [
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80",
  ],
};

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

async function seedCategories() {
  console.log("📂  Seeding categories…");

  const categories = [
    {
      name: "Giày Chạy Bộ",
      slug: "giay-chay-bo",
      description: "Giày chạy bộ Nike với công nghệ đệm tiên tiến, tối ưu hiệu suất cho mọi cung đường.",
      sortOrder: 1,
    },
    {
      name: "Giày Bóng Rổ",
      slug: "giay-bong-ro",
      description: "Giày bóng rổ Nike được các ngôi sao NBA tin dùng, mang lại sự bứt phá trên sân đấu.",
      sortOrder: 2,
    },
    {
      name: "Giày Thời Trang",
      slug: "giay-thoi-trang",
      description: "Giày Nike phong cách đường phố, kết hợp hoàn hảo giữa thời trang và thoải mái.",
      sortOrder: 3,
    },
    {
      name: "Giày Tập Luyện",
      slug: "giay-tap-luyen",
      description: "Giày Nike đa năng cho phòng gym và các bài tập cường độ cao.",
      sortOrder: 4,
    },
  ];

  const results: Array<{ id: bigint; slug: string }> = [];

  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        isActive: true,
        sortOrder: cat.sortOrder,
        updatedAt: now,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isActive: true,
        sortOrder: cat.sortOrder,
        createdAt: now,
        updatedAt: now,
      },
    });
    results.push({ id: record.id, slug: record.slug });
    console.log(`   ✓ Category: ${cat.name}`);
  }

  return results;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

interface ProductSeed {
  name: string;
  slug: string;
  sku: string;
  excerpt: string;
  description: string;
  priceMin: bigint;
  priceMax: bigint;
  compareAtPriceMin?: bigint;
  compareAtPriceMax?: bigint;
  isFeatured: boolean;
  categorySlug: string;
  images: string[];
  variants: Array<{
    title: string;
    sku: string;
    price: bigint;
    compareAtPrice?: bigint;
    optionValues: Record<string, string>;
    isDefault: boolean;
    stockQuantity: number;
  }>;
}

const PRODUCTS: ProductSeed[] = [
  // ── Running ──────────────────────────────────────────────────────────────
  {
    name: "Nike Air Max 90",
    slug: "nike-air-max-90",
    sku: "NK-AM90-001",
    excerpt: "Biểu tượng thời trang đường phố với đệm Air Max huyền thoại.",
    description:
      "Nike Air Max 90 là một trong những đôi giày biểu tượng nhất của Nike. Với đệm Air Max ở gót chân mang lại sự êm ái tuyệt vời, phần upper bằng da và lưới thoáng khí giúp chân luôn thoải mái. Thiết kế retro cổ điển kết hợp với màu sắc hiện đại, phù hợp cho cả thể thao lẫn thời trang đường phố.",
    priceMin: BigInt(2_890_000),
    priceMax: BigInt(3_190_000),
    compareAtPriceMin: BigInt(3_500_000),
    compareAtPriceMax: BigInt(3_800_000),
    isFeatured: true,
    categorySlug: "giay-thoi-trang",
    images: IMAGES.airMax90,
    variants: [
      {
        title: "Trắng / Đen — Size 40",
        sku: "NK-AM90-001-W-40",
        price: BigInt(2_890_000),
        compareAtPrice: BigInt(3_500_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "40" },
        isDefault: true,
        stockQuantity: 15,
      },
      {
        title: "Trắng / Đen — Size 41",
        sku: "NK-AM90-001-W-41",
        price: BigInt(2_890_000),
        compareAtPrice: BigInt(3_500_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "41" },
        isDefault: false,
        stockQuantity: 20,
      },
      {
        title: "Trắng / Đen — Size 42",
        sku: "NK-AM90-001-W-42",
        price: BigInt(2_890_000),
        compareAtPrice: BigInt(3_500_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "42" },
        isDefault: false,
        stockQuantity: 18,
      },
      {
        title: "Đen / Đỏ — Size 41",
        sku: "NK-AM90-001-B-41",
        price: BigInt(3_190_000),
        compareAtPrice: BigInt(3_800_000),
        optionValues: { "Màu sắc": "Đen / Đỏ", "Size": "41" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Đen / Đỏ — Size 42",
        sku: "NK-AM90-001-B-42",
        price: BigInt(3_190_000),
        compareAtPrice: BigInt(3_800_000),
        optionValues: { "Màu sắc": "Đen / Đỏ", "Size": "42" },
        isDefault: false,
        stockQuantity: 12,
      },
    ],
  },
  {
    name: "Nike Air Force 1 '07",
    slug: "nike-air-force-1-07",
    sku: "NK-AF1-001",
    excerpt: "Đôi giày huyền thoại không bao giờ lỗi mốt — trắng tinh khôi, phong cách vượt thời gian.",
    description:
      "Nike Air Force 1 '07 là đôi giày bóng rổ đã trở thành biểu tượng văn hóa đường phố toàn cầu. Phần upper bằng da cao cấp, đế Air-Sole êm ái, thiết kế cổ thấp linh hoạt. Màu trắng tinh khôi dễ phối đồ, phù hợp với mọi phong cách từ casual đến streetwear.",
    priceMin: BigInt(2_490_000),
    priceMax: BigInt(2_490_000),
    compareAtPriceMin: BigInt(2_900_000),
    compareAtPriceMax: BigInt(2_900_000),
    isFeatured: true,
    categorySlug: "giay-thoi-trang",
    images: IMAGES.airForce1,
    variants: [
      {
        title: "Trắng — Size 38",
        sku: "NK-AF1-001-W-38",
        price: BigInt(2_490_000),
        compareAtPrice: BigInt(2_900_000),
        optionValues: { "Màu sắc": "Trắng", "Size": "38" },
        isDefault: false,
        stockQuantity: 8,
      },
      {
        title: "Trắng — Size 39",
        sku: "NK-AF1-001-W-39",
        price: BigInt(2_490_000),
        compareAtPrice: BigInt(2_900_000),
        optionValues: { "Màu sắc": "Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 12,
      },
      {
        title: "Trắng — Size 40",
        sku: "NK-AF1-001-W-40",
        price: BigInt(2_490_000),
        compareAtPrice: BigInt(2_900_000),
        optionValues: { "Màu sắc": "Trắng", "Size": "40" },
        isDefault: true,
        stockQuantity: 25,
      },
      {
        title: "Trắng — Size 41",
        sku: "NK-AF1-001-W-41",
        price: BigInt(2_490_000),
        compareAtPrice: BigInt(2_900_000),
        optionValues: { "Màu sắc": "Trắng", "Size": "41" },
        isDefault: false,
        stockQuantity: 20,
      },
      {
        title: "Trắng — Size 42",
        sku: "NK-AF1-001-W-42",
        price: BigInt(2_490_000),
        compareAtPrice: BigInt(2_900_000),
        optionValues: { "Màu sắc": "Trắng", "Size": "42" },
        isDefault: false,
        stockQuantity: 15,
      },
    ],
  },
  {
    name: "Nike Air Jordan 1 Retro High OG",
    slug: "nike-air-jordan-1-retro-high-og",
    sku: "NK-AJ1-001",
    excerpt: "Đôi giày huyền thoại của Michael Jordan — biểu tượng của bóng rổ và văn hóa sneaker.",
    description:
      "Nike Air Jordan 1 Retro High OG tái hiện thiết kế gốc từ năm 1985 của Michael Jordan. Phần upper bằng da cao cấp, cổ cao bảo vệ mắt cá chân, đế Air-Sole huyền thoại. Đây là đôi giày không thể thiếu trong bộ sưu tập của bất kỳ sneakerhead nào.",
    priceMin: BigInt(4_500_000),
    priceMax: BigInt(5_200_000),
    isFeatured: true,
    categorySlug: "giay-bong-ro",
    images: IMAGES.airJordan1,
    variants: [
      {
        title: "Chicago — Size 40",
        sku: "NK-AJ1-001-CHI-40",
        price: BigInt(4_500_000),
        optionValues: { "Màu sắc": "Chicago (Đỏ/Trắng/Đen)", "Size": "40" },
        isDefault: true,
        stockQuantity: 5,
      },
      {
        title: "Chicago — Size 41",
        sku: "NK-AJ1-001-CHI-41",
        price: BigInt(4_500_000),
        optionValues: { "Màu sắc": "Chicago (Đỏ/Trắng/Đen)", "Size": "41" },
        isDefault: false,
        stockQuantity: 7,
      },
      {
        title: "Chicago — Size 42",
        sku: "NK-AJ1-001-CHI-42",
        price: BigInt(4_500_000),
        optionValues: { "Màu sắc": "Chicago (Đỏ/Trắng/Đen)", "Size": "42" },
        isDefault: false,
        stockQuantity: 6,
      },
      {
        title: "Royal Blue — Size 41",
        sku: "NK-AJ1-001-ROY-41",
        price: BigInt(5_200_000),
        optionValues: { "Màu sắc": "Royal Blue", "Size": "41" },
        isDefault: false,
        stockQuantity: 4,
      },
      {
        title: "Royal Blue — Size 42",
        sku: "NK-AJ1-001-ROY-42",
        price: BigInt(5_200_000),
        optionValues: { "Màu sắc": "Royal Blue", "Size": "42" },
        isDefault: false,
        stockQuantity: 3,
      },
    ],
  },
  {
    name: "Nike React Infinity Run Flyknit 3",
    slug: "nike-react-infinity-run-flyknit-3",
    sku: "NK-RIRF3-001",
    excerpt: "Giày chạy bộ với đệm React siêu êm, thiết kế giúp giảm chấn thương tối đa.",
    description:
      "Nike React Infinity Run Flyknit 3 được thiết kế để giúp bạn chạy bộ an toàn hơn với ít chấn thương hơn. Đệm Nike React mang lại cảm giác êm ái và đàn hồi tuyệt vời. Upper Flyknit ôm chân hoàn hảo, thoáng khí và nhẹ nhàng. Lý tưởng cho các buổi chạy dài.",
    priceMin: BigInt(3_290_000),
    priceMax: BigInt(3_490_000),
    compareAtPriceMin: BigInt(3_800_000),
    compareAtPriceMax: BigInt(4_000_000),
    isFeatured: false,
    categorySlug: "giay-chay-bo",
    images: IMAGES.reactInfinity,
    variants: [
      {
        title: "Xanh Navy / Trắng — Size 39",
        sku: "NK-RIRF3-001-NV-39",
        price: BigInt(3_290_000),
        compareAtPrice: BigInt(3_800_000),
        optionValues: { "Màu sắc": "Xanh Navy / Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Xanh Navy / Trắng — Size 40",
        sku: "NK-RIRF3-001-NV-40",
        price: BigInt(3_290_000),
        compareAtPrice: BigInt(3_800_000),
        optionValues: { "Màu sắc": "Xanh Navy / Trắng", "Size": "40" },
        isDefault: true,
        stockQuantity: 15,
      },
      {
        title: "Xanh Navy / Trắng — Size 41",
        sku: "NK-RIRF3-001-NV-41",
        price: BigInt(3_290_000),
        compareAtPrice: BigInt(3_800_000),
        optionValues: { "Màu sắc": "Xanh Navy / Trắng", "Size": "41" },
        isDefault: false,
        stockQuantity: 18,
      },
      {
        title: "Đen / Vàng — Size 40",
        sku: "NK-RIRF3-001-BK-40",
        price: BigInt(3_490_000),
        compareAtPrice: BigInt(4_000_000),
        optionValues: { "Màu sắc": "Đen / Vàng", "Size": "40" },
        isDefault: false,
        stockQuantity: 8,
      },
      {
        title: "Đen / Vàng — Size 42",
        sku: "NK-RIRF3-001-BK-42",
        price: BigInt(3_490_000),
        compareAtPrice: BigInt(4_000_000),
        optionValues: { "Màu sắc": "Đen / Vàng", "Size": "42" },
        isDefault: false,
        stockQuantity: 9,
      },
    ],
  },
  {
    name: "Nike Air Zoom Pegasus 40",
    slug: "nike-air-zoom-pegasus-40",
    sku: "NK-AZP40-001",
    excerpt: "Người bạn đồng hành đáng tin cậy cho mọi cung đường chạy bộ.",
    description:
      "Nike Air Zoom Pegasus 40 tiếp tục di sản của dòng Pegasus huyền thoại với những cải tiến vượt bậc. Đệm Zoom Air phản hồi nhanh, upper Flyknit thoáng khí, đế ngoài cao su bền bỉ. Phù hợp cho cả người mới bắt đầu lẫn vận động viên chuyên nghiệp.",
    priceMin: BigInt(2_990_000),
    priceMax: BigInt(3_290_000),
    isFeatured: false,
    categorySlug: "giay-chay-bo",
    images: IMAGES.pegasus,
    variants: [
      {
        title: "Xanh Lá / Trắng — Size 39",
        sku: "NK-AZP40-001-GR-39",
        price: BigInt(2_990_000),
        optionValues: { "Màu sắc": "Xanh Lá / Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 12,
      },
      {
        title: "Xanh Lá / Trắng — Size 40",
        sku: "NK-AZP40-001-GR-40",
        price: BigInt(2_990_000),
        optionValues: { "Màu sắc": "Xanh Lá / Trắng", "Size": "40" },
        isDefault: true,
        stockQuantity: 20,
      },
      {
        title: "Xanh Lá / Trắng — Size 41",
        sku: "NK-AZP40-001-GR-41",
        price: BigInt(2_990_000),
        optionValues: { "Màu sắc": "Xanh Lá / Trắng", "Size": "41" },
        isDefault: false,
        stockQuantity: 22,
      },
      {
        title: "Cam / Đen — Size 41",
        sku: "NK-AZP40-001-OR-41",
        price: BigInt(3_290_000),
        optionValues: { "Màu sắc": "Cam / Đen", "Size": "41" },
        isDefault: false,
        stockQuantity: 7,
      },
      {
        title: "Cam / Đen — Size 42",
        sku: "NK-AZP40-001-OR-42",
        price: BigInt(3_290_000),
        optionValues: { "Màu sắc": "Cam / Đen", "Size": "42" },
        isDefault: false,
        stockQuantity: 9,
      },
    ],
  },
  {
    name: "Nike LeBron 21",
    slug: "nike-lebron-21",
    sku: "NK-LBJ21-001",
    excerpt: "Giày bóng rổ đỉnh cao của LeBron James — sức mạnh, tốc độ và phong cách.",
    description:
      "Nike LeBron 21 được thiết kế riêng cho LeBron James, một trong những cầu thủ bóng rổ vĩ đại nhất mọi thời đại. Đệm Air Zoom Turbo ở mũi giày và Max Air ở gót mang lại sự bứt phá và hạ cánh êm ái. Upper Knitposite kết hợp độ bền và sự linh hoạt tuyệt vời.",
    priceMin: BigInt(5_490_000),
    priceMax: BigInt(5_990_000),
    isFeatured: true,
    categorySlug: "giay-bong-ro",
    images: IMAGES.lebron,
    variants: [
      {
        title: "Đen / Vàng — Size 40",
        sku: "NK-LBJ21-001-BK-40",
        price: BigInt(5_490_000),
        optionValues: { "Màu sắc": "Đen / Vàng", "Size": "40" },
        isDefault: false,
        stockQuantity: 5,
      },
      {
        title: "Đen / Vàng — Size 41",
        sku: "NK-LBJ21-001-BK-41",
        price: BigInt(5_490_000),
        optionValues: { "Màu sắc": "Đen / Vàng", "Size": "41" },
        isDefault: true,
        stockQuantity: 8,
      },
      {
        title: "Đen / Vàng — Size 42",
        sku: "NK-LBJ21-001-BK-42",
        price: BigInt(5_490_000),
        optionValues: { "Màu sắc": "Đen / Vàng", "Size": "42" },
        isDefault: false,
        stockQuantity: 6,
      },
      {
        title: "Trắng / Xanh — Size 41",
        sku: "NK-LBJ21-001-WB-41",
        price: BigInt(5_990_000),
        optionValues: { "Màu sắc": "Trắng / Xanh", "Size": "41" },
        isDefault: false,
        stockQuantity: 4,
      },
      {
        title: "Trắng / Xanh — Size 42",
        sku: "NK-LBJ21-001-WB-42",
        price: BigInt(5_990_000),
        optionValues: { "Màu sắc": "Trắng / Xanh", "Size": "42" },
        isDefault: false,
        stockQuantity: 3,
      },
    ],
  },
  {
    name: "Nike Kyrie Infinity",
    slug: "nike-kyrie-infinity",
    sku: "NK-KYI-001",
    excerpt: "Giày bóng rổ của Kyrie Irving — kiểm soát bóng tuyệt đỉnh, di chuyển linh hoạt.",
    description:
      "Nike Kyrie Infinity được thiết kế cho phong cách chơi bóng sáng tạo và linh hoạt của Kyrie Irving. Đế ngoài hình tròn đặc trưng giúp xoay người nhanh chóng, đệm Zoom Air phản hồi tức thì. Upper ôm chân chắc chắn, hỗ trợ tối đa cho các pha dribble phức tạp.",
    priceMin: BigInt(3_790_000),
    priceMax: BigInt(4_190_000),
    isFeatured: false,
    categorySlug: "giay-bong-ro",
    images: IMAGES.kyrie,
    variants: [
      {
        title: "Xanh Dương / Trắng — Size 40",
        sku: "NK-KYI-001-BL-40",
        price: BigInt(3_790_000),
        optionValues: { "Màu sắc": "Xanh Dương / Trắng", "Size": "40" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Xanh Dương / Trắng — Size 41",
        sku: "NK-KYI-001-BL-41",
        price: BigInt(3_790_000),
        optionValues: { "Màu sắc": "Xanh Dương / Trắng", "Size": "41" },
        isDefault: true,
        stockQuantity: 14,
      },
      {
        title: "Xanh Dương / Trắng — Size 42",
        sku: "NK-KYI-001-BL-42",
        price: BigInt(3_790_000),
        optionValues: { "Màu sắc": "Xanh Dương / Trắng", "Size": "42" },
        isDefault: false,
        stockQuantity: 11,
      },
      {
        title: "Đen / Đỏ — Size 41",
        sku: "NK-KYI-001-BR-41",
        price: BigInt(4_190_000),
        optionValues: { "Màu sắc": "Đen / Đỏ", "Size": "41" },
        isDefault: false,
        stockQuantity: 6,
      },
    ],
  },
  {
    name: "Nike Free RN 5.0 Next Nature",
    slug: "nike-free-rn-5-0-next-nature",
    sku: "NK-FRN5-001",
    excerpt: "Giày chạy bộ tự nhiên, linh hoạt như chân trần — cảm giác tự do tuyệt đối.",
    description:
      "Nike Free RN 5.0 Next Nature mang lại cảm giác chạy bộ tự nhiên nhất có thể. Đế linh hoạt với các rãnh cắt sâu cho phép bàn chân cử động tự nhiên. Upper làm từ vật liệu tái chế thân thiện môi trường. Nhẹ nhàng và thoáng khí, lý tưởng cho các buổi chạy ngắn và tập luyện.",
    priceMin: BigInt(1_990_000),
    priceMax: BigInt(2_290_000),
    compareAtPriceMin: BigInt(2_500_000),
    compareAtPriceMax: BigInt(2_800_000),
    isFeatured: false,
    categorySlug: "giay-chay-bo",
    images: IMAGES.freeRun,
    variants: [
      {
        title: "Hồng / Trắng — Size 37",
        sku: "NK-FRN5-001-PK-37",
        price: BigInt(1_990_000),
        compareAtPrice: BigInt(2_500_000),
        optionValues: { "Màu sắc": "Hồng / Trắng", "Size": "37" },
        isDefault: false,
        stockQuantity: 15,
      },
      {
        title: "Hồng / Trắng — Size 38",
        sku: "NK-FRN5-001-PK-38",
        price: BigInt(1_990_000),
        compareAtPrice: BigInt(2_500_000),
        optionValues: { "Màu sắc": "Hồng / Trắng", "Size": "38" },
        isDefault: true,
        stockQuantity: 20,
      },
      {
        title: "Hồng / Trắng — Size 39",
        sku: "NK-FRN5-001-PK-39",
        price: BigInt(1_990_000),
        compareAtPrice: BigInt(2_500_000),
        optionValues: { "Màu sắc": "Hồng / Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 18,
      },
      {
        title: "Xanh Mint / Trắng — Size 38",
        sku: "NK-FRN5-001-MT-38",
        price: BigInt(2_290_000),
        compareAtPrice: BigInt(2_800_000),
        optionValues: { "Màu sắc": "Xanh Mint / Trắng", "Size": "38" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Xanh Mint / Trắng — Size 39",
        sku: "NK-FRN5-001-MT-39",
        price: BigInt(2_290_000),
        compareAtPrice: BigInt(2_800_000),
        optionValues: { "Màu sắc": "Xanh Mint / Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 12,
      },
    ],
  },
  {
    name: "Nike Blazer Mid '77 Vintage",
    slug: "nike-blazer-mid-77-vintage",
    sku: "NK-BLZ77-001",
    excerpt: "Phong cách retro những năm 70 — đơn giản, thanh lịch và không bao giờ lỗi mốt.",
    description:
      "Nike Blazer Mid '77 Vintage tái hiện thiết kế bóng rổ cổ điển từ thập niên 70. Phần upper bằng da và da lộn cao cấp, cổ giày cao bảo vệ mắt cá chân. Logo Swoosh lớn đặc trưng và đế cao su vintage tạo nên vẻ đẹp retro không thể nhầm lẫn.",
    priceMin: BigInt(2_190_000),
    priceMax: BigInt(2_490_000),
    isFeatured: false,
    categorySlug: "giay-thoi-trang",
    images: IMAGES.blazer,
    variants: [
      {
        title: "Trắng / Đen — Size 39",
        sku: "NK-BLZ77-001-WB-39",
        price: BigInt(2_190_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "39" },
        isDefault: false,
        stockQuantity: 12,
      },
      {
        title: "Trắng / Đen — Size 40",
        sku: "NK-BLZ77-001-WB-40",
        price: BigInt(2_190_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "40" },
        isDefault: true,
        stockQuantity: 18,
      },
      {
        title: "Trắng / Đen — Size 41",
        sku: "NK-BLZ77-001-WB-41",
        price: BigInt(2_190_000),
        optionValues: { "Màu sắc": "Trắng / Đen", "Size": "41" },
        isDefault: false,
        stockQuantity: 15,
      },
      {
        title: "Đen / Trắng — Size 40",
        sku: "NK-BLZ77-001-BW-40",
        price: BigInt(2_490_000),
        optionValues: { "Màu sắc": "Đen / Trắng", "Size": "40" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Đen / Trắng — Size 41",
        sku: "NK-BLZ77-001-BW-41",
        price: BigInt(2_490_000),
        optionValues: { "Màu sắc": "Đen / Trắng", "Size": "41" },
        isDefault: false,
        stockQuantity: 8,
      },
    ],
  },
  {
    name: "Nike Cortez",
    slug: "nike-cortez",
    sku: "NK-CRZ-001",
    excerpt: "Đôi giày đầu tiên của Nike — di sản lịch sử với thiết kế vượt thời gian.",
    description:
      "Nike Cortez là đôi giày đầu tiên được Nike sản xuất vào năm 1972, mang trong mình lịch sử và di sản của thương hiệu. Thiết kế đơn giản với phần upper bằng da, đế EVA êm ái và logo Swoosh cổ điển. Đây là đôi giày hoàn hảo cho những ai yêu thích phong cách retro chính thống.",
    priceMin: BigInt(1_790_000),
    priceMax: BigInt(1_990_000),
    compareAtPriceMin: BigInt(2_200_000),
    compareAtPriceMax: BigInt(2_400_000),
    isFeatured: false,
    categorySlug: "giay-thoi-trang",
    images: IMAGES.cortez,
    variants: [
      {
        title: "Trắng / Đỏ — Size 38",
        sku: "NK-CRZ-001-WR-38",
        price: BigInt(1_790_000),
        compareAtPrice: BigInt(2_200_000),
        optionValues: { "Màu sắc": "Trắng / Đỏ", "Size": "38" },
        isDefault: false,
        stockQuantity: 10,
      },
      {
        title: "Trắng / Đỏ — Size 39",
        sku: "NK-CRZ-001-WR-39",
        price: BigInt(1_790_000),
        compareAtPrice: BigInt(2_200_000),
        optionValues: { "Màu sắc": "Trắng / Đỏ", "Size": "39" },
        isDefault: false,
        stockQuantity: 14,
      },
      {
        title: "Trắng / Đỏ — Size 40",
        sku: "NK-CRZ-001-WR-40",
        price: BigInt(1_790_000),
        compareAtPrice: BigInt(2_200_000),
        optionValues: { "Màu sắc": "Trắng / Đỏ", "Size": "40" },
        isDefault: true,
        stockQuantity: 20,
      },
      {
        title: "Đen / Trắng — Size 39",
        sku: "NK-CRZ-001-BW-39",
        price: BigInt(1_990_000),
        compareAtPrice: BigInt(2_400_000),
        optionValues: { "Màu sắc": "Đen / Trắng", "Size": "39" },
        isDefault: false,
        stockQuantity: 8,
      },
      {
        title: "Đen / Trắng — Size 40",
        sku: "NK-CRZ-001-BW-40",
        price: BigInt(1_990_000),
        compareAtPrice: BigInt(2_400_000),
        optionValues: { "Màu sắc": "Đen / Trắng", "Size": "40" },
        isDefault: false,
        stockQuantity: 11,
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Main seed function
// ---------------------------------------------------------------------------

async function seedProducts(
  categoryMap: Map<string, bigint>,
) {
  console.log("\n👟  Seeding products…");

  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);

    // Upsert the product
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        sku: p.sku,
        excerpt: p.excerpt,
        description: p.description,
        status: "published",
        isActive: true,
        isFeatured: p.isFeatured,
        currency: "VND",
        priceMin: p.priceMin,
        priceMax: p.priceMax,
        compareAtPriceMin: p.compareAtPriceMin ?? null,
        compareAtPriceMax: p.compareAtPriceMax ?? null,
        stockStatus: "instock",
        primaryCategoryId: categoryId ?? null,
        publishedAt: now,
        updatedAt: now,
      },
      create: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        excerpt: p.excerpt,
        description: p.description,
        type: "variable",
        status: "published",
        isActive: true,
        isFeatured: p.isFeatured,
        currency: "VND",
        priceMin: p.priceMin,
        priceMax: p.priceMax,
        compareAtPriceMin: p.compareAtPriceMin ?? null,
        compareAtPriceMax: p.compareAtPriceMax ?? null,
        stockStatus: "instock",
        trackInventory: true,
        primaryCategoryId: categoryId ?? null,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    });

    // Link product → category (category_product pivot)
    if (categoryId) {
      await prisma.categoryProduct.upsert({
        where: {
          categoryId_productId: {
            categoryId,
            productId: product.id,
          },
        },
        update: {},
        create: {
          categoryId,
          productId: product.id,
          createdAt: now,
          updatedAt: now,
        },
      });
    }

    // Delete existing images and variants so we can re-create them cleanly
    // (avoids duplicate rows on re-runs while keeping the product record)
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });

    // Create images
    for (let i = 0; i < p.images.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          disk: "url",
          path: p.images[i]!,
          alt: `${p.name} — ảnh ${i + 1}`,
          isPrimary: i === 0,
          sortOrder: i,
          createdAt: now,
          updatedAt: now,
        },
      });
    }

    // Create variants
    for (const v of p.variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          title: v.title,
          sku: v.sku,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          optionValues: v.optionValues,
          isDefault: v.isDefault,
          isActive: true,
          stockStatus: "instock",
          stockQuantity: v.stockQuantity,
          createdAt: now,
          updatedAt: now,
        },
      });
    }

    console.log(`   ✓ ${p.name} (${p.variants.length} variants, ${p.images.length} images)`);
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main() {
  console.log("🌱  Nike Store — database seed starting…\n");

  const categories = await seedCategories();
  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

  await seedProducts(categoryMap);

  const productCount = await prisma.product.count({
    where: { status: "published", isActive: true },
  });

  console.log(`\n✅  Seed complete — ${productCount} published products in database.`);
}

main()
  .catch((err) => {
    console.error("❌  Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
