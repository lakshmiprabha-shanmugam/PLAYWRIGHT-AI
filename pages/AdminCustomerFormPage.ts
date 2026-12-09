import { Page, Locator } from '@playwright/test';

export class AdminCustomerFormPage {
    private readonly page: Page;

    // Locators
    private readonly hdrEditCustomer: Locator;
    private readonly txtFirstName: Locator;
    private readonly txtLastName: Locator;
    private readonly txtEmail: Locator;
    private readonly drpStatus: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the local OpenCart 3 admin Edit Customer form)
        this.hdrEditCustomer = page.getByRole('heading', { name: 'Edit Customer' });
        this.txtFirstName = page.getByLabel('First Name', { exact: true });
        this.txtLastName = page.getByLabel('Last Name', { exact: true });
        this.txtEmail = page.getByLabel('E-Mail', { exact: true });
        this.drpStatus = page.locator('#input-status');
    }

    /**
     * Verifies the Edit Customer form is displayed
     * @returns Promise<boolean> - true if the "Edit Customer" heading is visible
     */
    async isCustomerFormPageExists(): Promise<boolean> {
        try {
            await this.hdrEditCustomer.waitFor();
            return await this.hdrEditCustomer.isVisible();
        } catch (error) {
            console.log(`Error checking customer form page: ${error}`);
            return false;
        }
    }

    /**
     * Reads the First Name field
     * @returns Promise<string> - First name shown in the form
     */
    async getFirstName(): Promise<string> {
        return await this.txtFirstName.inputValue();
    }

    /**
     * Reads the Last Name field
     * @returns Promise<string> - Last name shown in the form
     */
    async getLastName(): Promise<string> {
        return await this.txtLastName.inputValue();
    }

    /**
     * Reads the E-Mail field
     * @returns Promise<string> - Email shown in the form
     */
    async getEmail(): Promise<string> {
        return await this.txtEmail.inputValue();
    }

    /**
     * Reads the selected Status option
     * @returns Promise<string> - e.g. "Enabled" or "Disabled"
     */
    async getStatus(): Promise<string> {
        return (await this.drpStatus.locator('option:checked').innerText()).trim();
    }
}
