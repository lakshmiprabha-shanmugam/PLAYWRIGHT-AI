/**
 * Test Case: End-to-End Shopping Flow
 *
 * Tags: @master @e2e @web
 *
 * Steps:
 * 1) Register a new customer with unique generated data and verify success
 * 2) Log out
 * 3) Log in again with the new credentials and verify authentication
 * 4) Search for a known product and open its details page
 * 5) Add the product to the cart and open the cart
 * 6) Verify product, quantity, unit price and cart total
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';
import { RegistrationData } from '../../pages/RegisterPage';

test('End-to-end shopping journey test @master @e2e @web', async ({ homePage, registerPage, loginPage }) => {
    // The full journey visits ~12 pages on a remote site, so allow more than the 30s default
    test.setTimeout(120_000);

    const { productName, productQuantity, totalPrice } = Helper.getProductDetails();
    const customer: RegistrationData = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `${Date.now()}_${RandomDataUtil.getEmail()}`,
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(),
    };

    const myAccountPage = await test.step('1) Register a new customer', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists(), 'Registration page should be displayed').toBeTruthy();
        await registerPage.completeRegistration(customer);
        expect(await registerPage.getConfirmationMsg(), 'Registration should succeed').toBe('Your Account Has Been Created!');
        return await registerPage.clickContinueToMyAccount();
    });

    const homeAfterLogout = await test.step('2) Log out', async () => {
        const logoutPage = await myAccountPage.clickLogout();
        expect(await logoutPage.isLogoutPageExists(), 'Logout confirmation should be displayed').toBeTruthy();
        return await logoutPage.clickContinue();
    });

    await test.step('3) Log in again with the new credentials', async () => {
        await homeAfterLogout.clickMyAccount();
        await homeAfterLogout.clickLogin();
        expect(await loginPage.isLoginPageExists(), 'Login page should be displayed').toBeTruthy();
        await loginPage.login(customer.email, customer.password);
        expect(await myAccountPage.isMyAccountPageExists(), 'New customer should be authenticated').toBeTruthy();
    });

    const productPage = await test.step('4) Search for the product and open its details page', async () => {
        const searchResultsPage = await homeAfterLogout.searchProduct(productName);
        expect(await searchResultsPage.isProductExist(productName), `"${productName}" should be found`).toBeTruthy();
        const product = await searchResultsPage.selectProduct(productName);
        expect(await product.isProductPageExists(productName), 'Product details page should be displayed').toBeTruthy();
        return product;
    });

    const cartPage = await test.step('5) Add the product to the cart and open the cart', async () => {
        await productPage.setQuantity(productQuantity);
        await productPage.addToCart();
        expect(await productPage.getConfirmationMessage(), 'Add-to-cart confirmation should be shown')
            .toBe(`Success: You have added ${productName} to your shopping cart!`);
        const cart = await productPage.clickShoppingCartLink();
        expect(await cart.isCartPageExists(), 'Shopping cart page should be displayed').toBeTruthy();
        return cart;
    });

    await test.step('6) Verify product, quantity, price and total', async () => {
        expect(await cartPage.isProductInCart(productName), `"${productName}" should be in the cart`).toBeTruthy();
        expect(await cartPage.getProductQuantity(productName), 'Quantity should match').toBe(productQuantity);

        const unitPrice = Helper.convertPriceToNumber(await cartPage.getProductUnitPrice(productName));
        const lineTotal = Helper.convertPriceToNumber(await cartPage.getProductTotal(productName));
        const cartTotal = Helper.convertPriceToNumber(await cartPage.getCartTotal());
        const expectedTotal = Helper.convertPriceToNumber(totalPrice);

        expect(lineTotal, 'Line total should equal unit price x quantity').toBeCloseTo(unitPrice * Number(productQuantity), 2);
        expect(cartTotal, 'Cart total should match the expected total price').toBeCloseTo(expectedTotal, 2);
    });

    console.log(`✅ ✔️ End-to-end journey completed successfully for ${customer.email}`);
});
