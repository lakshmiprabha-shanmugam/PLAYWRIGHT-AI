import { Page, Locator } from '@playwright/test';
import { AdminDashboardPage } from './AdminDashboardPage';

export class AdminLoginPage {
    private readonly page: Page;

    // Locators
    private readonly hdrLogin: Locator;
    private readonly txtUsername: Locator;
    private readonly txtPassword: Locator;
    private readonly btnLogin: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the local OpenCart 3 admin login page)
        this.hdrLogin = page.getByRole('heading', { level: 1, name: /Please enter your login details/ });
        this.txtUsername = page.getByRole('textbox', { name: 'Username' });
        this.txtPassword = page.getByRole('textbox', { name: 'Password' });
        this.btnLogin = page.getByRole('button', { name: 'Login' });
    }

    /**
     * Verifies the admin login page is displayed
     * @returns Promise<boolean> - true if the login heading is visible
     */
    async isAdminLoginPageExists(): Promise<boolean> {
        try {
            await this.hdrLogin.waitFor();
            return await this.hdrLogin.isVisible();
        } catch (error) {
            console.log(`Error checking admin login page: ${error}`);
            return false;
        }
    }

    /**
     * Enters the admin username
     * @param username - Admin username
     */
    async setUsername(username: string): Promise<void> {
        await this.txtUsername.fill(username);
    }

    /**
     * Enters the admin password
     * @param password - Admin password
     */
    async setPassword(password: string): Promise<void> {
        await this.txtPassword.fill(password);
    }

    /**
     * Clicks the Login button
     */
    async clickLogin(): Promise<void> {
        await this.btnLogin.click();
    }

    /**
     * Logs in to the admin portal and waits for the dashboard
     * @param username - Admin username
     * @param password - Admin password
     * @returns Promise<AdminDashboardPage> - Instance of the admin dashboard
     */
    async login(username: string, password: string): Promise<AdminDashboardPage> {
        try {
            await this.setUsername(username);
            await this.setPassword(password);
            await this.clickLogin();
            await this.page.waitForURL(/route=common\/dashboard/);
            return new AdminDashboardPage(this.page);
        } catch (error) {
            console.log(`Error logging in to the admin portal: ${error}`);
            throw error;
        }
    }
}
