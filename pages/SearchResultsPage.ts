import { Page, Locator } from '@playwright/test';
import { ProductPage } from './ProductPage';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly hdrSearch: Locator;
    private readonly lnkProductNames: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrSearch = page.getByRole('heading', { level: 1, name: /^Search - / });
        this.lnkProductNames = page.locator('.product-thumb h4 a');
    }

    /**
     * Verifies the search results page is displayed
     * @returns Promise<boolean> - true if the "Search - <term>" heading is visible
     */
    async isSearchResultsPageExists(): Promise<boolean> {
        try {
            await this.hdrSearch.waitFor();
            return await this.hdrSearch.isVisible();
        } catch (error) {
            console.log(`Error checking search results page: ${error}`);
            return false;
        }
    }

    /**
     * Checks whether a product with exactly this name is listed in the results
     * @param productName - Product name to look for
     * @returns Promise<boolean> - true if the product is listed
     */
    async isProductExist(productName: string): Promise<boolean> {
        try {
            const product = this.lnkProductNames.filter({ hasText: new RegExp(`^${productName}$`) });
            await product.first().waitFor();
            return (await product.count()) > 0;
        } catch (error) {
            console.log(`Error checking product in results: ${error}`);
            return false;
        }
    }

    /**
     * Reads the names of all products in the results
     * @returns Promise<string[]> - Product names
     */
    async getProductNames(): Promise<string[]> {
        await this.lnkProductNames.first().waitFor();
        return (await this.lnkProductNames.allInnerTexts()).map((name) => name.trim());
    }

    /**
     * Opens the product details page for the given product
     * @param productName - Product name to open
     * @returns Promise<ProductPage> - Instance of the product page
     */
    async selectProduct(productName: string): Promise<ProductPage> {
        try {
            await this.page.locator('.product-thumb h4').getByRole('link', { name: productName, exact: true }).click();
            await this.page.waitForURL(/route=product\/product/, { waitUntil: 'domcontentloaded' });
            return new ProductPage(this.page);
        } catch (error) {
            console.log(`Error selecting product: ${error}`);
            throw error;
        }
    }
}
