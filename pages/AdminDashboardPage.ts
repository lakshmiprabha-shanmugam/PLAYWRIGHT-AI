import { Page, Locator } from '@playwright/test';
import { AdminCustomerListPage } from './AdminCustomerListPage';

export class AdminDashboardPage {
    private readonly page: Page;

    // Locators
    private readonly hdrDashboard: Locator;
    private readonly mdlSecurityAlert: Locator;
    private readonly btnCloseSecurityAlert: Locator;
    private readonly mnuCustomers: Locator;
    private readonly lnkCustomers: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the local OpenCart 3 admin dashboard)
        this.hdrDashboard = page.getByRole('heading', { level: 1, name: 'Dashboard' });
        this.mdlSecurityAlert = page.locator('#modal-security');
        // The close "×" button is aria-hidden, so it is located by its class
        this.btnCloseSecurityAlert = this.mdlSecurityAlert.locator('button.close');
        this.mnuCustomers = page.locator('#menu-customer > a');
        // The sub-menu links carry a CSS icon in their accessible name, so match the visible text
        this.lnkCustomers = page.locator('#menu-customer ul').getByText('Customers', { exact: true });
    }

    /**
     * Verifies the admin dashboard is displayed
     * @returns Promise<boolean> - true if the Dashboard heading is visible
     */
    async isDashboardPageExists(): Promise<boolean> {
        try {
            await this.hdrDashboard.waitFor();
            return await this.hdrDashboard.isVisible();
        } catch (error) {
            console.log(`Error checking admin dashboard: ${error}`);
            return false;
        }
    }

    /**
     * Closes the "Important Security Notification!" pop-up when OpenCart shows it
     */
    async closeSecurityAlertIfPresent(): Promise<void> {
        await this.page.waitForLoadState('load');
        if (await this.mdlSecurityAlert.isVisible()) {
            await this.btnCloseSecurityAlert.click();
            await this.mdlSecurityAlert.waitFor({ state: 'hidden' });
        }
    }

    /**
     * Opens Customers -> Customers from the left menu
     * @returns Promise<AdminCustomerListPage> - Instance of the customer list page
     */
    async navigateToCustomers(): Promise<AdminCustomerListPage> {
        try {
            await this.closeSecurityAlertIfPresent();
            await this.mnuCustomers.click();
            await this.lnkCustomers.click();
            await this.page.waitForURL(/route=customer\/customer&/);
            return new AdminCustomerListPage(this.page);
        } catch (error) {
            console.log(`Error opening the Customers page: ${error}`);
            throw error;
        }
    }
}
