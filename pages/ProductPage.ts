import { Page, Locator } from '@playwright/test';
import { CartPage } from './CartPage';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly hdrProductName: Locator;
    private readonly txtPrice: Locator;
    private readonly txtQuantity: Locator;
    private readonly btnAddToCart: Locator;
    private readonly msgSuccess: Locator;
    private readonly lnkShoppingCartInAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrProductName = page.locator('#content h1');
        this.txtPrice = page.locator('#content ul.list-unstyled h2');
        this.txtQuantity = page.getByLabel('Qty');
        this.btnAddToCart = page.locator('#button-cart');
        this.msgSuccess = page.locator('.alert-success');
        this.lnkShoppingCartInAlert = this.msgSuccess.getByRole('link', { name: 'shopping cart' });
    }

    /**
     * Verifies the product details page for the given product is displayed
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the heading matches and Add to Cart is visible
     */
    async isProductPageExists(productName: string): Promise<boolean> {
        try {
            await this.hdrProductName.waitFor();
            const heading = (await this.hdrProductName.innerText()).trim();
            return heading === productName && (await this.btnAddToCart.isVisible());
        } catch (error) {
            console.log(`Error checking product page: ${error}`);
            return false;
        }
    }

    /**
     * Reads the product price shown on the details page
     * @returns Promise<string> - Price text, e.g. "$602.00"
     */
    async getPrice(): Promise<string> {
        return (await this.txtPrice.innerText()).trim();
    }

    /**
     * Sets the quantity to add (only when the product offers a quantity field)
     * @param quantity - Quantity to add
     */
    async setQuantity(quantity: string): Promise<void> {
        if (await this.txtQuantity.isVisible()) {
            await this.txtQuantity.fill(quantity);
        }
    }

    /**
     * Clicks "Add to Cart"
     */
    async addToCart(): Promise<void> {
        await this.btnAddToCart.click();
    }

    /**
     * Reads the success alert shown after adding to cart
     * @returns Promise<string> - e.g. "Success: You have added MacBook to your shopping cart!"
     */
    async getConfirmationMessage(): Promise<string> {
        await this.msgSuccess.waitFor();
        return (await this.msgSuccess.innerText()).replace('×', '').trim();
    }

    /**
     * Opens the cart through the "shopping cart" link in the success alert
     * @returns Promise<CartPage> - Instance of the shopping cart page
     */
    async clickShoppingCartLink(): Promise<CartPage> {
        await this.lnkShoppingCartInAlert.click();
        await this.page.waitForURL(/route=checkout\/cart/, { waitUntil: 'domcontentloaded' });
        return new CartPage(this.page);
    }
}
