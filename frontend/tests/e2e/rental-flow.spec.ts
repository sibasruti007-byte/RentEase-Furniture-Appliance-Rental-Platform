import { test, expect } from '@playwright/test';

/**
 * RentEase Production End-to-End User Journey:
 * Register -> Browse Catalog -> Check Serviceability -> View Product -> Cart -> Checkout -> Active Rentals -> Maintenance -> Return
 */
test.describe('RentEase Complete Customer Lifecycle E2E Journey', () => {
  test('Customer completes full rental flow: browse, rent, ticket, return', async ({ page }) => {
    // 1. Visit Homepage & Verify Hero & Branding
    await page.goto('/');
    await expect(page).toHaveTitle(/RentEase/);
    await expect(page.locator('text=RentEase')).toBeVisible();

    // 2. Check Pincode Serviceability
    const pincodeInput = page.locator('input[placeholder*="pincode"]');
    await pincodeInput.fill('560034');
    await page.click('button:has-text("Check Service")');
    await expect(page.locator('text=Delivers to')).toBeVisible();

    // 3. Navigate to Catalog
    await page.click('a:has-text("Explore Catalog")');
    await expect(page).toHaveURL(/.*catalog/);
    await expect(page.locator('h1')).toContainText('Explore Catalog');

    // 4. View Product Detail Page (Queen Bed)
    const productCard = page.locator('text=Solid Sheesham Wood Queen Bed').first();
    await expect(productCard).toBeVisible();
    await productCard.click();
    await expect(page).toHaveURL(/.*products\/queen-wood-bed-storage/);

    // Verify PDP specs, price, and tenure chips
    await expect(page.locator('h1')).toContainText('Solid Sheesham Wood Queen Bed');
    await expect(page.locator('text=Refundable Deposit')).toBeVisible();

    // Switch tenure to 6M
    await page.click('button:has-text("6M")');

    // 5. Add to Cart
    await page.click('button:has-text("Add to Cart")');
    await expect(page.locator('text=Added to Cart')).toBeVisible();

    // 6. Go to Cart
    await page.goto('/cart');
    await expect(page.locator('h1')).toContainText('Rental Cart');
    await expect(page.locator('text=Order Summary')).toBeVisible();
    await expect(page.locator('text=Total Due Today')).toBeVisible();

    // 7. Proceed to Checkout
    await page.click('button:has-text("Proceed to Delivery & Checkout")');
    await expect(page).toHaveURL(/.*checkout/);

    // Verify Address & Slot Selection
    await expect(page.locator('h1')).toContainText('Checkout & Delivery');
    await page.click('button:has-text("Pay & Confirm Rental")');

    // 8. Verify Order Confirmation Screen
    await expect(page.locator('text=Booking Confirmed')).toBeVisible();
    await expect(page.locator('text=Order #')).toBeVisible();

    // 9. Navigate to My Active Rentals Dashboard
    await page.click('a:has-text("View in My Active Rentals")');
    await expect(page).toHaveURL(/.*dashboard\/rentals/);
    await expect(page.locator('h2')).toContainText('Active Rentals');
    await expect(page.locator('text=days remaining').first()).toBeVisible();

    // 10. Open Maintenance Ticket Screen
    await page.goto('/dashboard/maintenance');
    await expect(page.locator('h2')).toContainText('Maintenance & Doorstep Repairs');
    await page.click('button:has-text("Raise New Ticket")');

    // Fill and submit ticket
    await page.fill('input[placeholder*="Hydraulic lift"]', 'Drawer hinge alignment needed');
    await page.fill('textarea[placeholder*="describe the issue"]', 'The bottom drawer slider needs lubrication and alignment.');
    await page.click('button:has-text("Submit Ticket")');
    await expect(page.locator('text=Ticket created')).toBeVisible();

    // 11. Schedule Return Modal
    await page.goto('/dashboard/rentals');
    await page.click('button:has-text("Schedule Return").first()');
    await expect(page.locator('h3:has-text("Schedule Return Pickup")')).toBeVisible();
    await page.click('button:has-text("Confirm Pickup")');
    await expect(page.locator('text=Return pickup scheduled')).toBeVisible();
  });
});
