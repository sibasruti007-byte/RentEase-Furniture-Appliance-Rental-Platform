import { describe, it, expect } from 'vitest';
import { catalogService } from '@/server/services/catalog.service';

describe('Catalog & Serviceability Service', () => {
  describe('checkPincode', () => {
    it('verifies supported Indian metro pincodes', async () => {
      const blr = await catalogService.checkPincode('560034');
      expect(blr.isServiceable).toBe(true);
      expect(blr.city).toBe('Bengaluru');
      expect(blr.areaName).toBe('Koramangala');

      const mum = await catalogService.checkPincode('400001');
      expect(mum.isServiceable).toBe(true);
      expect(mum.city).toBe('Mumbai');

      const del = await catalogService.checkPincode('110001');
      expect(del.isServiceable).toBe(true);
      expect(del.city).toBe('Delhi NCR');
    });

    it('returns unserviceable for unlisted pincodes', async () => {
      const unlisted = await catalogService.checkPincode('999999');
      expect(unlisted.isServiceable).toBe(false);
      expect(unlisted.message).toContain('does not currently deliver');
    });
  });

  describe('getCategories', () => {
    it('returns all furniture and appliance categories', async () => {
      const categories = await catalogService.getCategories();
      expect(categories.length).toBeGreaterThanOrEqual(10);
      expect(categories.some((c) => c.slug === 'beds-mattresses')).toBe(true);
      expect(categories.some((c) => c.slug === 'refrigerators')).toBe(true);
    });
  });

  describe('getProducts', () => {
    it('filters products by category type', async () => {
      const furnitureOnly = await catalogService.getProducts({ type: 'FURNITURE', limit: 20 });
      expect(furnitureOnly.products.length).toBeGreaterThan(0);
      furnitureOnly.products.forEach((p) => {
        expect(p.categoryType).toBe('FURNITURE');
      });

      const appliancesOnly = await catalogService.getProducts({ type: 'APPLIANCE', limit: 20 });
      expect(appliancesOnly.products.length).toBeGreaterThan(0);
      appliancesOnly.products.forEach((p) => {
        expect(p.categoryType).toBe('APPLIANCE');
      });
    });

    it('filters by category slug', async () => {
      const sofas = await catalogService.getProducts({ category: 'sofas-seating' });
      expect(sofas.products.length).toBeGreaterThan(0);
      sofas.products.forEach((p) => {
        expect(p.categorySlug).toBe('sofas-seating');
      });
    });

    it('filters by maximum monthly rent', async () => {
      const maxRent = 600;
      const budgetItems = await catalogService.getProducts({ maxRent });
      budgetItems.products.forEach((p) => {
        expect(p.monthlyRent).toBeLessThanOrEqual(maxRent);
      });
    });

    it('searches products by keywords', async () => {
      const searchResult = await catalogService.getProducts({ search: 'refrigerator' });
      expect(searchResult.products.length).toBeGreaterThan(0);
      expect(searchResult.products[0].name.toLowerCase()).toContain('refrigerator');
    });
  });

  describe('getProductBySlug', () => {
    it('fetches single product with complete tenure pricing', async () => {
      const product = await catalogService.getProductBySlug('queen-wood-bed-storage');
      expect(product).not.toBeNull();
      expect(product?.name).toContain('Queen Bed');
      expect(product?.prices['12M']).toBeDefined();
      expect(product?.prices['6M']).toBeDefined();
      expect(product?.prices['3M']).toBeDefined();
      expect(product?.prices['12M'].rent).toBeLessThan(product?.prices['3M'].rent); // 12M discount
    });

    it('returns null for non-existent slug', async () => {
      const notFound = await catalogService.getProductBySlug('non-existent-product-slug-xyz');
      expect(notFound).toBeNull();
    });
  });
});
