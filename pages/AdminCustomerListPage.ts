import { Page, Locator } from '@playwright/test';
import { AdminCustomerFormPage } from './AdminCustomerFormPage';

export type AdminCustomerRow = {
    customerName: string;
    email: string;
    status: string;
};

export class AdminCustomerListPage {
    private readonly page: Page;

    // Locators
    private readonly hdrCustomers: Locator;
    private readonly txtFilterEmail: Locator;
    private readonly btnFilter: Locator;
    private readonly customerRows: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the local OpenCart 3 admin Customers list)
        this.hdrCustomers = page.getByRole('heading', { level: 1, name: 'Customers' });
        this.txtFilterEmail = page.getByLabel('E-Mail', { exact: true });
        this.btnFilter = page.getByRole('button', { name: 'Filter' });
        this.customerRows = page.locator('#form-customer tbody tr');
    }

    /**
     * Verifies the customer list page is displayed
     * @returns Promise<boolean> - true if the Customers heading is visible
     */
    async isCustomerListPageExists(): Promise<boolean> {
        try {
            await this.hdrCustomers.waitFor();
            return await this.hdrCustomers.isVisible();
        } catch (error) {
            console.log(`Error checking customer list page: ${error}`);
            return false;
        }
    }

    /**
     * Filters the customer list by email address
     * @param email - Email address to search for
     */
    async filterByEmail(email: string): Promise<void> {
        try {
            await this.txtFilterEmail.fill(email);
            await this.btnFilter.click();
            await this.page.waitForURL(/filter_email=/);
        } catch (error) {
            console.log(`Error filtering customers by email: ${error}`);
            throw error;
        }
    }

    /**
     * Returns the row of the customer with the given email
     * @param email - Customer email address
     * @returns Locator - The matching table row
     */
    private getCustomerRow(email: string): Locator {
        return this.customerRows.filter({ hasText: email });
    }

    /**
     * Counts the customers listed with the given email
     * @param email - Customer email address
     * @returns Promise<number> - Number of matching rows
     */
    async getCustomerCount(email: string): Promise<number> {
        return await this.getCustomerRow(email).count();
    }

    /**
     * Reads the name, email and status columns of a customer row
     * @param email - Customer email address
     * @returns Promise<AdminCustomerRow> - Values shown in the list
     */
    async getCustomerRowDetails(email: string): Promise<AdminCustomerRow> {
        // Columns: [checkbox, Customer Name, E-Mail, Customer Group, Status, IP, Date Added, Action]
        const cells = this.getCustomerRow(email).locator('td');
        return {
            customerName: (await cells.nth(1).innerText()).trim(),
            email: (await cells.nth(2).innerText()).trim(),
            status: (await cells.nth(4).innerText()).trim(),
        };
    }

    /**
     * Opens the edit form of the customer with the given email
     * @param email - Customer email address
     * @returns Promise<AdminCustomerFormPage> - Instance of the customer form page
     */
    async clickEditCustomer(email: string): Promise<AdminCustomerFormPage> {
        try {
            await this.getCustomerRow(email).locator('a.btn-primary').click();
            await this.page.waitForURL(/route=customer\/customer\/edit/);
            return new AdminCustomerFormPage(this.page);
        } catch (error) {
            console.log(`Error opening the customer record: ${error}`);
            throw error;
        }
    }
}
