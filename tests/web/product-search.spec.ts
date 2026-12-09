/**
 * Test Case: Product Search Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Open the application
 * 2) Enter a known product name in the header search and submit
 * 3) Verify the search results page is displayed
 * 4) Verify the expected product appears and its name matches the search
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Product search test @master @sanity @web', async ({ homePage }) => {
    const { productName } = Helper.getProductDetails();

    const searchResultsPage = await test.step('1) Search for a known product', async () => {
        return await homePage.searchProduct(productName);
    });

    await test.step('2) Verify the search results page', async () => {
        expect(await searchResultsPage.isSearchResultsPageExists(), 'Search results page should be displayed').toBeTruthy();
    });

    await test.step('3) Verify the expected product is listed', async () => {
        expect(await searchResultsPage.isProductExist(productName), `"${productName}" should appear in the results`).toBeTruthy();
        const names = await searchResultsPage.getProductNames();
        expect(names, 'Results should contain the exact product name').toContain(productName);
        for (const name of names) {
            expect(name.toLowerCase(), 'Every result should match the search criteria').toContain(productName.toLowerCase());
        }
    });

    console.log('✅ ✔️ Product search completed successfully!');
});
