/**
 * Test Case: Valid Login Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Open the application
 * 2) Navigate to My Account -> Login and verify the login page
 * 3) Log in with the configured valid customer credentials
 * 4) Verify the customer reaches the My Account page
 * 5) Verify the authenticated account navigation is visible
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Valid login test @master @sanity @web', async ({ homePage, loginPage, myAccountPage }) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Navigate to My Account -> Login', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists(), 'Login page should be displayed').toBeTruthy();
    });

    await test.step('2) Log in with valid credentials', async () => {
        await loginPage.login(email, password);
    });

    await test.step('3) Verify the My Account page and authenticated navigation', async () => {
        expect(await myAccountPage.isMyAccountPageExists(), 'Customer should be redirected to My Account').toBeTruthy();
        expect(await myAccountPage.isAccountMenuExists(), 'Authenticated account menu should be visible').toBeTruthy();
    });

    console.log('✅ ✔️ Valid login completed successfully!');
});
