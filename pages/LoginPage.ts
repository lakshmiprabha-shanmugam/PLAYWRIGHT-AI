import { Page, Locator } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly hdrReturningCustomer: Locator;
    private readonly txtEmail: Locator;
    private readonly txtPassword: Locator;
    private readonly btnLogin: Locator;
    private readonly msgWarning: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrReturningCustomer = page.getByRole('heading', { name: 'Returning Customer' });
        this.txtEmail = page.getByPlaceholder('E-Mail Address');
        this.txtPassword = page.getByPlaceholder('Password');
        this.btnLogin = page.getByRole('button', { name: 'Login' });
        this.msgWarning = page.locator('.alert-danger');
    }

    /**
     * Verifies the login page is displayed
     * @returns Promise<boolean> - true if the "Returning Customer" section is visible
     */
    async isLoginPageExists(): Promise<boolean> {
        try {
            await this.hdrReturningCustomer.waitFor();
            return await this.hdrReturningCustomer.isVisible();
        } catch (error) {
            console.log(`Error checking login page: ${error}`);
            return false;
        }
    }

    /**
     * Enters the email address (an empty string leaves the field empty)
     * @param email - Email address
     */
    async setEmail(email: string): Promise<void> {
        await this.txtEmail.fill(email);
    }

    /**
     * Enters the password (an empty string leaves the field empty)
     * @param password - Password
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
     * Logs in with the given credentials
     * @param email - Email address
     * @param password - Password
     */
    async login(email: string, password: string): Promise<void> {
        try {
            await this.setEmail(email);
            await this.setPassword(password);
            await this.clickLogin();
        } catch (error) {
            console.log(`Error during login: ${error}`);
            throw error;
        }
    }

    /**
     * Reads the warning shown after a failed login
     * @returns Promise<string> - Warning text, e.g. "Warning: No match for E-Mail Address and/or Password."
     */
    async getLoginErrorMessage(): Promise<string> {
        await this.msgWarning.waitFor();
        return (await this.msgWarning.innerText()).trim();
    }
}
