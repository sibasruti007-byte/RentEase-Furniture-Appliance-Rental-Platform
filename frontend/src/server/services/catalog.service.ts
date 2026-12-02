import { prisma } from '@/lib/prisma';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_CITIES, MOCK_SERVICE_AREAS } from '../mock-data/products';

export interface CatalogFilterParams {
  cityId?: string;
  category?: string;
  type?: 'FURNITURE' | 'APPLIANCE';
  search?: string;
  minRent?: number;
  maxRent?: number;
  tenure?: number;
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
}

export class CatalogService {
  /**
   * Check if a 6-digit Indian PIN code is serviceable
   */
  async checkPincode(pincode: string) {
    if (process.env.NODE_ENV !== 'test' && process.env.USE_MOCK_DATA !== 'true') {
      try {
        const area = await prisma.serviceArea.findFirst({
          where: { pincode, active: true },
          include: { city: true },
        });

        if (area) {
          return {
            isServiceable: true,
            pincode,
            areaName: area.areaName,
            city: area.city.name,
            cityId: area.city.id,
            deliveryMessage: `Delivers to ${area.areaName}, ${area.city.name} with free doorstep setup within 24 hours!`,
          };
        }
      } catch {
        // Fallback to in-memory mock service areas
      }
    }

    const mockArea = MOCK_SERVICE_AREAS.find((a) => a.pincode === pincode);
    if (mockArea) {
      return {
        isServiceable: true,
        pincode,
        areaName: mockArea.areaName,
        city: mockArea.city,
        cityId: `city-${mockArea.city.toLowerCase().substring(0, 3)}`,
        deliveryMessage: `Delivers to ${mockArea.areaName}, ${mockArea.city} with free doorstep setup within 24 hours!`,
      };
    }

    return {
      isServiceable: false,
      pincode,
      message: `Sorry, RentEase does not currently deliver to pincode ${pincode}. We are rapidly expanding!`,
    };
  }

  /**
   * Get all active categories with product counts
   */
  async getCategories() {
    if (process.env.NODE_ENV !== 'test' && process.env.USE_MOCK_DATA !== 'true') {
      try {
        const categories = await prisma.category.findMany({
          include: {
            _count: {
              select: { products: { where: { active: true } } },
            },
          },
          orderBy: { name: 'asc' },
        });

        if (categories && categories.length > 0) {
          return categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            type: c.type,
            icon: c.icon,
            count: c._count.products,
          }));
        }
      } catch {
        // Fallback
      }
    }

    return MOCK_CATEGORIES;
  }

  /**
   * Get all serviceable cities
   */
  async getCities() {
    try {
      const cities = await prisma.city.findMany({
        where: { active: true },
        include: {
          serviceAreas: { where: { active: true } },
        },
        orderBy: { name: 'asc' },
      });

      if (cities && cities.length > 0) return cities;
    } catch {
      // Fallback
    }

    return MOCK_CITIES;
  }

  /**
   * Query catalog with multi-faceted filtering, city inventory check, and pagination
   */
  async getProducts(params: CatalogFilterParams) {
    const {
      cityId,
      category,
      type,
      search,
      minRent,
      maxRent,
      sort = 'popular',
      page = 1,
      limit = 12,
    } = params;

    const skip = (page - 1) * limit;

    if (process.env.NODE_ENV !== 'test' && process.env.USE_MOCK_DATA !== 'true') {
      try {
        const where: any = { active: true };
        if (category) where.category = { slug: category };
        if (type) where.category = { ...where.category, type };

        if (search && search.trim().length > 0) {
          where.OR = [
            { name: { contains: search.trim(), mode: 'insensitive' } },
            { description: { contains: search.trim(), mode: 'insensitive' } },
            { material: { contains: search.trim(), mode: 'insensitive' } },
          ];
        }

        if (minRent !== undefined || maxRent !== undefined) {
          where.monthlyRent = {};
          if (minRent !== undefined) where.monthlyRent.gte = minRent;
          if (maxRent !== undefined) where.monthlyRent.lte = maxRent;
        }

        let orderBy: any = { createdAt: 'desc' };
        if (sort === 'price_asc') orderBy = { monthlyRent: 'asc' };
        else if (sort === 'price_desc') orderBy = { monthlyRent: 'desc' };
        else if (sort === 'popular') orderBy = { featured: 'desc' };

        const [products, totalCount] = await Promise.all([
          prisma.product.findMany({
            where,
            include: {
              category: true,
              tenures: { orderBy: { months: 'asc' } },
              units: cityId
                ? {
                    where: { cityId, status: 'AVAILABLE' },
                    select: { id: true, status: true },
                  }
                : false,
            },
            orderBy,
            skip,
            take: limit,
          }),
          prisma.product.count({ where }),
        ]);

        if (products && products.length > 0) {
          const formatted = products.map((p) => {
            const tenuresMap = (p.tenures || []).reduce((acc: any, t) => {
              acc[`${t.months}M`] = {
                rent: Number(t.monthlyRent),
                deposit: Number(p.securityDeposit),
                discountPercent: t.discountPercent,
              };
              return acc;
            }, {});

            return {
              id: p.id,
              name: p.name,
              slug: p.slug,
              description: p.description,
              monthlyRent: Number(p.monthlyRent),
              securityDeposit: Number(p.securityDeposit),
              category: p.category.name,
              categorySlug: p.category.slug,
              categoryType: p.category.type as 'FURNITURE' | 'APPLIANCE',
              images: p.images,
              featured: p.featured,
              material: p.material || undefined,
              dimensions: p.dimensions || undefined,
              powerRating: p.powerRating || undefined,
              prices: tenuresMap,
              inStock: cityId ? (p.units?.length ?? 0) > 0 : true,
            };
          });

          return {
            products: formatted,
            pagination: {
              total: totalCount,
              page,
              limit,
              totalPages: Math.ceil(totalCount / limit),
              hasMore: skip + products.length < totalCount,
            },
          };
        }
      } catch {
        // Fall back to Mock Products
      }
    }

    // Offline / Mock filtering pipeline
    let filtered = [...MOCK_PRODUCTS];

    if (category) {
      filtered = filtered.filter((p) => p.categorySlug === category);
    }

    if (type) {
      filtered = filtered.filter((p) => p.categoryType === type);
    }

    if (search && search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (minRent !== undefined) {
      filtered = filtered.filter((p) => p.monthlyRent >= minRent);
    }

    if (maxRent !== undefined) {
      filtered = filtered.filter((p) => p.monthlyRent <= maxRent);
    }

    if (sort === 'price_asc') {
      filtered.sort((a, b) => a.monthlyRent - b.monthlyRent);
    } else if (sort === 'price_desc') {
      filtered.sort((a, b) => b.monthlyRent - a.monthlyRent);
    } else if (sort === 'popular') {
      filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    const totalCount = filtered.length;
    const paginated = filtered.slice(skip, skip + limit);

    return {
      products: paginated,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
        hasMore: skip + paginated.length < totalCount,
      },
    };
  }

  /**
   * Get single product by slug
   */
  async getProductBySlug(slug: string, cityId?: string) {
    if (process.env.NODE_ENV !== 'test' && process.env.USE_MOCK_DATA !== 'true') {
      try {
        const product = await prisma.product.findUnique({
          where: { slug },
          include: {
            category: true,
            tenures: { orderBy: { months: 'asc' } },
            units: cityId
              ? { where: { cityId, status: 'AVAILABLE' } }
              : { where: { status: 'AVAILABLE' } },
          },
        });

        if (product) {
          const tenuresMap = (product.tenures || []).reduce((acc: any, t) => {
            acc[`${t.months}M`] = {
              months: t.months,
              rent: Number(t.monthlyRent),
              deposit: Number(product.securityDeposit),
              discountPercent: t.discountPercent,
            };
            return acc;
          }, {});

          return {
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            monthlyRent: Number(product.monthlyRent),
            securityDeposit: Number(product.securityDeposit),
            category: product.category.name,
            categorySlug: product.category.slug,
            categoryType: product.category.type as 'FURNITURE' | 'APPLIANCE',
            images: product.images,
            material: product.material || undefined,
            dimensions: product.dimensions || undefined,
            powerRating: product.powerRating || undefined,
            prices: tenuresMap,
            availableUnitsCount: product.units.length,
            inStock: product.units.length > 0,
          };
        }
      } catch {
        // Fallback
      }
    }

    const mockItem = MOCK_PRODUCTS.find((p) => p.slug === slug);
    if (!mockItem) return null;

    return {
      ...mockItem,
      availableUnitsCount: 5,
      inStock: true,
    };
  }
}

export const catalogService = new CatalogService();
