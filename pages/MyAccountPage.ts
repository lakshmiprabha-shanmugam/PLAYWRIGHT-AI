import { Page, Locator } from '@playwright/test';
import { LogoutPage } from './LogoutPage';

export class MyAccountPage {
    private readonly page: Page;

    // Locators
    private readonly hdrMyAccount: Locator;
    private readonly lnkLogout: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrMyAccount = page.locator('#content').getByRole('heading', { name: 'My Account', exact: true });
        this.lnkLogout = page.locator('#column-right').getByRole('link', { name: 'Logout' });
    }

    /**
     * Verifies the My Account page is displayed
     * @returns Promise<boolean> - true if the URL is the account page and the "My Account" heading is visible
     */
    async isMyAccountPageExists(): Promise<boolean> {
        try {
            await this.page.waitForURL(/route=account\/account/, { waitUntil: 'domcontentloaded' });
            await this.hdrMyAccount.waitFor();
            return await this.hdrMyAccount.isVisible();
        } catch (error) {
            console.log(`Error checking My Account page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies the authenticated account menu (with Logout) is shown
     * @returns Promise<boolean> - true if the Logout link is visible in the account menu
     */
    async isAccountMenuExists(): Promise<boolean> {
        try {
            return await this.lnkLogout.isVisible();
        } catch (error) {
            console.log(`Error checking account menu: ${error}`);
            return false;
        }
    }

    /**
     * Clicks "Logout" in the account menu
     * @returns Promise<LogoutPage> - Instance of the logout page
     */
    async clickLogout(): Promise<LogoutPage> {
        await this.lnkLogout.click();
        await this.page.waitForURL(/route=account\/logout/, { waitUntil: 'domcontentloaded' });
        return new LogoutPage(this.page);
    }
}
