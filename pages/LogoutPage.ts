import { Page, Locator } from '@playwright/test';
import { HomePage } from './HomePage';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly hdrAccountLogout: Locator;
    private readonly btnContinue: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrAccountLogout = page.getByRole('heading', { level: 1, name: 'Account Logout' });
        this.btnContinue = page.locator('#content').getByRole('link', { name: 'Continue' });
    }

    /**
     * Verifies the logout confirmation page is displayed
     * @returns Promise<boolean> - true if the "Account Logout" heading is visible
     */
    async isLogoutPageExists(): Promise<boolean> {
        try {
            await this.hdrAccountLogout.waitFor();
            return await this.hdrAccountLogout.isVisible();
        } catch (error) {
            console.log(`Error checking logout page: ${error}`);
            return false;
        }
    }

    /**
     * Clicks "Continue" on the logout page
     * @returns Promise<HomePage> - Instance of the home page
     */
    async clickContinue(): Promise<HomePage> {
        await this.btnContinue.click();
        await this.page.waitForURL(/route=common\/home/, { waitUntil: 'domcontentloaded' });
        return new HomePage(this.page);
    }
}
