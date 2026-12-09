import { Page, Locator } from '@playwright/test';
import { RegisterPage } from './RegisterPage';
import { LoginPage } from './LoginPage';
import { SearchResultsPage } from './SearchResultsPage';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly lnkMyAccount: Locator;
    private readonly lnkRegister: Locator;
    private readonly lnkLogin: Locator;
    private readonly lnkLogout: Locator;
    private readonly txtSearch: Locator;
    private readonly btnSearch: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.lnkMyAccount = page.locator('#top-links a[title="My Account"]');
        // includeHidden: the dropdown items exist in the page even while the menu is closed
        this.lnkRegister = page.locator('#top-links').getByRole('link', { name: 'Register', exact: true, includeHidden: true });
        this.lnkLogin = page.locator('#top-links').getByRole('link', { name: 'Login', exact: true, includeHidden: true });
        this.lnkLogout = page.locator('#top-links').getByRole('link', { name: 'Logout', exact: true, includeHidden: true });
        this.txtSearch = page.getByPlaceholder('Search', { exact: true });
        this.btnSearch = page.locator('#search button');
    }

    /**
     * Verifies the home page is displayed
     * @returns Promise<boolean> - true if the page title is "Your Store"
     */
    async isHomePageExists(): Promise<boolean> {
        try {
            return (await this.page.title()) === 'Your Store';
        } catch (error) {
            console.log(`Error checking home page: ${error}`);
            return false;
        }
    }

    /**
     * Opens the "My Account" dropdown in the top menu
     */
    async clickMyAccount(): Promise<void> {
        await this.lnkMyAccount.click();
    }

    /**
     * Clicks "Register" in the My Account dropdown
     * @returns Promise<RegisterPage> - Instance of the register page
     */
    async clickRegister(): Promise<RegisterPage> {
        await this.lnkRegister.click();
        return new RegisterPage(this.page);
    }

    /**
     * Clicks "Login" in the My Account dropdown
     * @returns Promise<LoginPage> - Instance of the login page
     */
    async clickLogin(): Promise<LoginPage> {
        await this.lnkLogin.click();
        return new LoginPage(this.page);
    }

    /**
     * Checks whether the My Account menu offers "Logout" (menu items exist in the page even while the dropdown is closed)
     * @returns Promise<boolean> - true if Logout is offered (customer is logged in)
     */
    async isLogoutOptionAvailable(): Promise<boolean> {
        await this.lnkLogin.or(this.lnkLogout).first().waitFor({ state: 'attached' });
        return (await this.lnkLogout.count()) > 0;
    }

    /**
     * Checks whether the My Account menu offers "Login" (menu items exist in the page even while the dropdown is closed)
     * @returns Promise<boolean> - true if Login is offered (customer is logged out)
     */
    async isLoginOptionAvailable(): Promise<boolean> {
        await this.lnkLogin.or(this.lnkLogout).first().waitFor({ state: 'attached' });
        return (await this.lnkLogin.count()) > 0;
    }

    /**
     * Types a product name in the header search box
     * @param productName - Product to search for
     */
    async enterProductName(productName: string): Promise<void> {
        await this.txtSearch.fill(productName);
    }

    /**
     * Clicks the search button and waits for the search results page
     * @returns Promise<SearchResultsPage> - Instance of the search results page
     */
    async clickSearch(): Promise<SearchResultsPage> {
        try {
            await this.btnSearch.click();
            await this.page.waitForURL(/route=product\/search/, { waitUntil: 'domcontentloaded' });
            return new SearchResultsPage(this.page);
        } catch (error) {
            console.log(`Error running search: ${error}`);
            throw error;
        }
    }

    /**
     * Searches for a product from the header search box
     * @param productName - Product to search for
     * @returns Promise<SearchResultsPage> - Instance of the search results page
     */
    async searchProduct(productName: string): Promise<SearchResultsPage> {
        await this.enterProductName(productName);
        return await this.clickSearch();
    }
}
