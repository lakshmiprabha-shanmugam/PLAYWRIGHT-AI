/**
 * Test Case: Logout Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Log in with valid customer credentials and verify authentication
 * 2) Click Logout in the account menu
 * 3) Verify the "Account Logout" confirmation page
 * 4) Click Continue and verify the redirect to the home page
 * 5) Verify authenticated account options are no longer available
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('User logout test @master @regression @web', async ({ homePage, loginPage, myAccountPage }) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Log in with valid credentials', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
        await loginPage.login(email, password);
        expect(await myAccountPage.isMyAccountPageExists(), 'Login should succeed before logout').toBeTruthy();
    });

    const logoutPage = await test.step('2) Click Logout', async () => {
        return await myAccountPage.clickLogout();
    });

    await test.step('3) Verify the logout confirmation page', async () => {
        expect(await logoutPage.isLogoutPageExists(), '"Account Logout" page should be displayed').toBeTruthy();
    });

    const homeAfterLogout = await test.step('4) Click Continue and verify the home page', async () => {
        const home = await logoutPage.clickContinue();
        expect(await home.isHomePageExists(), 'Customer should be redirected to the home page').toBeTruthy();
        return home;
    });

    await test.step('5) Verify authenticated options are no longer available', async () => {
        expect(await homeAfterLogout.isLogoutOptionAvailable(), 'Logout option should no longer be offered').toBeFalsy();
        expect(await homeAfterLogout.isLoginOptionAvailable(), 'Login option should be offered again').toBeTruthy();
    });

    console.log('✅ ✔️ Logout completed successfully!');
});
