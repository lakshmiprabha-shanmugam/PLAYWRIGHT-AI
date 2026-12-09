/**
 * Test Case: User Registration Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open the application
 * 2) Navigate to My Account -> Register and verify the registration page
 * 3) Generate unique customer data
 * 4) Fill all mandatory fields, accept the Privacy Policy and submit
 * 5) Verify "Your Account Has Been Created!"
 * 6) Verify the new account is available through My Account navigation
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { RegistrationData } from '../../pages/RegisterPage';

test('User registration test @master @sanity @regression @web', async ({ homePage, registerPage }) => {
    // Unique data so the test can run repeatedly
    const customer: RegistrationData = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `${Date.now()}_${RandomDataUtil.getEmail()}`,
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(),
    };

    await test.step('1) Open the application', async () => {
        expect(await homePage.isHomePageExists(), 'Home page should be displayed').toBeTruthy();
    });

    await test.step('2) Navigate to My Account -> Register', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists(), 'Registration page should be displayed').toBeTruthy();
    });

    await test.step('3) Fill the form, accept the Privacy Policy and submit', async () => {
        await registerPage.completeRegistration(customer);
    });

    await test.step('4) Verify the account-created confirmation', async () => {
        const confirmation = await registerPage.getConfirmationMsg();
        expect(confirmation, 'Confirmation heading should be shown').toBe('Your Account Has Been Created!');
    });

    await test.step('5) Verify the account is available through My Account navigation', async () => {
        const myAccountPage = await registerPage.clickContinueToMyAccount();
        expect(await myAccountPage.isMyAccountPageExists(), 'My Account page should open for the new customer').toBeTruthy();
        expect(await myAccountPage.isAccountMenuExists(), 'Authenticated account menu should be visible').toBeTruthy();
    });

    console.log(`✅ ✔️ Registration completed successfully for ${customer.email}`);
});
