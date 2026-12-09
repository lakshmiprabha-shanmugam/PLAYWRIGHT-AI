/**
 * Test Case: Add Product to Cart
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Search for a known product and open its details page
 * 2) Set the quantity and click Add to Cart
 * 3) Verify the success message
 * 4) Open the shopping cart
 * 5) Verify the product is present with the requested quantity
 *
 * Runs as a guest so the cart starts empty on every run.
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Add product to cart test @master @regression @web', async ({ homePage }) => {
    // Search, product page and cart on the remote demo site regularly exceed the 30s default
    test.setTimeout(90_000);

    const { productName, productQuantity } = Helper.getProductDetails();

    const productPage = await test.step('1) Search for the product and open its details page', async () => {
        const searchResultsPage = await homePage.searchProduct(productName);
        const product = await searchResultsPage.selectProduct(productName);
        expect(await product.isProductPageExists(productName), 'Product details page should be displayed').toBeTruthy();
        return product;
    });

    await test.step('2) Set the quantity and add to cart', async () => {
        await productPage.setQuantity(productQuantity);
        await productPage.addToCart();
    });

    await test.step('3) Verify the success message', async () => {
        const message = await productPage.getConfirmationMessage();
        expect(message, 'Add-to-cart confirmation should be shown').toBe(`Success: You have added ${productName} to your shopping cart!`);
    });

    const cartPage = await test.step('4) Open the shopping cart', async () => {
        const cart = await productPage.clickShoppingCartLink();
        expect(await cart.isCartPageExists(), 'Shopping cart page should be displayed').toBeTruthy();
        return cart;
    });

    await test.step('5) Verify the product and quantity in the cart', async () => {
        expect(await cartPage.isProductInCart(productName), `"${productName}" should be in the cart`).toBeTruthy();
        expect(await cartPage.getProductQuantity(productName), 'Cart quantity should match the requested quantity').toBe(productQuantity);
    });

    console.log('✅ ✔️ Product added to cart successfully!');
});
