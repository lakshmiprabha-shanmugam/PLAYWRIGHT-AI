/**
 * Test Case: Invalid Login Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Navigate to My Account -> Login
 * 2) Enter an invalid email and password and submit
 * 3) Verify the warning "Warning: No match for E-Mail Address and/or Password."
 * 4) Verify the customer is not authenticated
 *
 * Note: random credentials are used so repeated runs never trigger OpenCart's
 * login-attempt lockout on the shared valid test account.
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

// The remote demo site can be slow to load when the suite runs in parallel.
// Set at file level so the extra time also covers the homePage fixture that opens the site.
test.describe.configure({ timeout: 60_000 });

test('Invalid login test @master @regression @web', async ({ homePage, loginPage }) => {
    const invalidEmail = `${Date.now()}_${RandomDataUtil.getEmail()}`;
    const invalidPassword = RandomDataUtil.getPassword();

    await test.step('1) Navigate to My Account -> Login', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists(), 'Login page should be displayed').toBeTruthy();
    });

    await test.step('2) Submit invalid credentials', async () => {
        await loginPage.login(invalidEmail, invalidPassword);
    });

    await test.step('3) Verify the warning message', async () => {
        const warning = await loginPage.getLoginErrorMessage();
        expect(warning, 'Expected login warning should be shown').toBe('Warning: No match for E-Mail Address and/or Password.');
    });

    await test.step('4) Verify the customer is not authenticated', async () => {
        expect(await loginPage.isLoginPageExists(), 'Customer should stay on the login page').toBeTruthy();
        expect(await homePage.isLoginOptionAvailable(), 'Login option should still be offered').toBeTruthy();
        expect(await homePage.isLogoutOptionAvailable(), 'Logout option should not be offered').toBeFalsy();
    });

    console.log('✅ ✔️ Invalid login was rejected as expected!');
});
