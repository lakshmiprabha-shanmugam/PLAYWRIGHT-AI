import { test as base, Page } from '@playwright/test';
import dotenv from 'dotenv';
import { HomePage } from '../pages/HomePage';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';
import { MyAccountPage } from '../pages/MyAccountPage';
import { LogoutPage } from '../pages/LogoutPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminCustomerListPage } from '../pages/AdminCustomerListPage';
import { AdminCustomerFormPage } from '../pages/AdminCustomerFormPage';

dotenv.config();

// Application URLs come from .env
const APP_URL = process.env.WEB_APP_URL as string;
const ADMIN_APP_URL = process.env.ADMIN_APP_URL as string;

// Options a spec can override with test.use({ ... })
type FixtureOptions = {
    // Storefront URL opened by the homePage fixture (defaults to WEB_APP_URL)
    appUrl: string;
};

type PageFixtures = {
    homePage: HomePage;
    registerPage: RegisterPage;
    loginPage: LoginPage;
    myAccountPage: MyAccountPage;
    logoutPage: LogoutPage;
    searchResultsPage: SearchResultsPage;
    productPage: ProductPage;
    cartPage: CartPage;
    // Admin pages share one separate browser tab
    adminPage: Page;
    adminLoginPage: AdminLoginPage;
    adminDashboardPage: AdminDashboardPage;
    adminCustomerListPage: AdminCustomerListPage;
    adminCustomerFormPage: AdminCustomerFormPage;
};

export const test = base.extend<PageFixtures & FixtureOptions>({
    appUrl: [APP_URL, { option: true }],

    // Entry point: opens the application before handing over the home page
    homePage: async ({ page, appUrl }, use) => {
        if (!appUrl) {
            throw new Error('WEB_APP_URL is not set in .env');
        }
        await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
        await use(new HomePage(page));
    },
    registerPage: async ({ page }, use) => {
        await use(new RegisterPage(page));
    },
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    myAccountPage: async ({ page }, use) => {
        await use(new MyAccountPage(page));
    },
    logoutPage: async ({ page }, use) => {
        await use(new LogoutPage(page));
    },
    searchResultsPage: async ({ page }, use) => {
        await use(new SearchResultsPage(page));
    },
    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    // Separate tab for the admin portal, so the storefront session is not replaced
    adminPage: async ({ context }, use) => {
        const adminPage = await context.newPage();
        await use(adminPage);
    },
    // Admin entry point: opens the admin login page
    adminLoginPage: async ({ adminPage }, use) => {
        if (!ADMIN_APP_URL) {
            throw new Error('ADMIN_APP_URL is not set in .env');
        }
        await adminPage.goto(ADMIN_APP_URL, { waitUntil: 'domcontentloaded' });
        await use(new AdminLoginPage(adminPage));
    },
    adminDashboardPage: async ({ adminPage }, use) => {
        await use(new AdminDashboardPage(adminPage));
    },
    adminCustomerListPage: async ({ adminPage }, use) => {
        await use(new AdminCustomerListPage(adminPage));
    },
    adminCustomerFormPage: async ({ adminPage }, use) => {
        await use(new AdminCustomerFormPage(adminPage));
    },
});

// Cleanup: close the page and context after each test if still open
test.afterEach(async ({ page, context }) => {
    if (!page.isClosed()) {
        await page.close();
    }
    await context.close();
});

export { expect } from '@playwright/test';
