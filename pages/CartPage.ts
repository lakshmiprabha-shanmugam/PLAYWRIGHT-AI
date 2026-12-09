import { Page, Locator } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly hdrShoppingCart: Locator;
    private readonly cartRows: Locator;
    private readonly totalsRows: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        // Cart columns: Image | Product Name | Model | Quantity | Unit Price | Total
        this.hdrShoppingCart = page.getByRole('heading', { level: 1, name: /^Shopping Cart/ });
        this.cartRows = page.locator('#content form .table-responsive tbody tr');
        this.totalsRows = page.locator('#content table').filter({ hasText: 'Sub-Total:' }).locator('tr');
    }

    /**
     * Returns the cart row for the given product
     * @param productName - Product name in the cart
     * @returns Locator - The table row
     */
    private getProductRow(productName: string): Locator {
        return this.cartRows.filter({
            has: this.page.getByRole('link', { name: productName, exact: true }),
        });
    }

    /**
     * Verifies the shopping cart page is displayed
     * @returns Promise<boolean> - true if the "Shopping Cart" heading is visible
     */
    async isCartPageExists(): Promise<boolean> {
        try {
            await this.hdrShoppingCart.waitFor();
            return await this.hdrShoppingCart.isVisible();
        } catch (error) {
            console.log(`Error checking cart page: ${error}`);
            return false;
        }
    }

    /**
     * Checks whether the product is listed in the cart
     * @param productName - Product name
     * @returns Promise<boolean> - true if the product row exists
     */
    async isProductInCart(productName: string): Promise<boolean> {
        try {
            await this.getProductRow(productName).first().waitFor();
            return (await this.getProductRow(productName).count()) > 0;
        } catch (error) {
            console.log(`Error checking product in cart: ${error}`);
            return false;
        }
    }

    /**
     * Reads the quantity of the product in the cart
     * @param productName - Product name
     * @returns Promise<string> - Quantity, e.g. "1"
     */
    async getProductQuantity(productName: string): Promise<string> {
        return await this.getProductRow(productName).first().locator('input[name^="quantity"]').inputValue();
    }

    /**
     * Reads the unit price of the product in the cart
     * @param productName - Product name
     * @returns Promise<string> - Unit price, e.g. "$602.00"
     */
    async getProductUnitPrice(productName: string): Promise<string> {
        return (await this.getProductRow(productName).first().locator('td').nth(4).innerText()).trim();
    }

    /**
     * Reads the line total of the product in the cart
     * @param productName - Product name
     * @returns Promise<string> - Line total, e.g. "$602.00"
     */
    async getProductTotal(productName: string): Promise<string> {
        return (await this.getProductRow(productName).first().locator('td').nth(5).innerText()).trim();
    }

    /**
     * Reads the cart grand total (the "Total:" row of the totals table)
     * @returns Promise<string> - Grand total, e.g. "$602.00"
     */
    async getCartTotal(): Promise<string> {
        const totalRow = this.totalsRows.filter({
            has: this.page.locator('td', { hasText: /^\s*Total:\s*$/ }),
        });
        return (await totalRow.locator('td').last().innerText()).trim();
    }
}
