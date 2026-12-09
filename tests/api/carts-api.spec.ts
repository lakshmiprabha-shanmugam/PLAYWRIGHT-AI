/**
 * Test Suite: FakeStore Carts API
 *
 * Tags: @master @sanity @regression @api
 *
 * Covers:
 * 1) Get all carts
 * 2) Get cart by ID
 * 3) Get carts by date range
 * 4) Get user carts
 * 5) Get carts with limit
 * 6) Sort carts ascending / descending
 * 7) Create / Update / Delete cart
 */

import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Carts API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const CART_ID = Number(process.env.CART_ID ?? 1);
    const USER_ID = Number(process.env.USER_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);
    const START_DATE = process.env.START_DATE ?? '2019-12-10';
    const END_DATE = process.env.END_DATE ?? '2020-10-10';

    // ---------------------------------------------------------
    // GET - All Carts
    // ---------------------------------------------------------

    test('GET - All Carts @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

        expect(response.status(), 'Get all carts should return 200').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'Response should be an array').toBeTruthy();
        expect(carts.length, 'At least one cart should be returned').toBeGreaterThan(0);

        carts.forEach((cart: any) => {
            expect(typeof cart.id, `id should be a number for cart ${JSON.stringify(cart.id)}`).toBe('number');
            expect(typeof cart.userId, `userId should be a number for cart ${cart.id}`).toBe('number');
            expect(Array.isArray(cart.products), `products should be an array for cart ${cart.id}`).toBeTruthy();
        });

        console.log(`✅ ${carts.length} carts returned`);
    });

    // ---------------------------------------------------------
    // GET - Cart by ID
    // ---------------------------------------------------------

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get cart by ID should return 200').toBe(200);

        const cart = await response.json();

        expect(cart.id, 'Returned cart ID should match the requested ID').toBe(CART_ID);
        expect(typeof cart.userId, 'userId should be a number').toBe('number');
        expect(cart.products.length, 'Cart should contain at least one product').toBeGreaterThan(0);

        console.log(`✅ Cart ${CART_ID} returned correctly`);
    });

    // ---------------------------------------------------------
    // GET - Carts by Date Range
    // ---------------------------------------------------------

    test('GET - Carts by Date Range @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', START_DATE)
            .replace('{enddate}', END_DATE)}`;
        const response = await request.get(url);

        expect(response.status(), 'Get carts by date range should return 200').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'Response should be an array').toBeTruthy();
        expect(carts.length, `At least one cart should exist between ${START_DATE} and ${END_DATE}`).toBeGreaterThan(0);

        // The API returns ISO date-time strings, so compare against the whole start and end days
        const rangeStart = new Date(`${START_DATE}T00:00:00.000Z`).getTime();
        const rangeEnd = new Date(`${END_DATE}T23:59:59.999Z`).getTime();

        carts.forEach((cart: any) => {
            const cartDate = new Date(cart.date).getTime();
            expect(cartDate, `Cart ${cart.id} date ${cart.date} should be on or after ${START_DATE}`).toBeGreaterThanOrEqual(rangeStart);
            expect(cartDate, `Cart ${cart.id} date ${cart.date} should be on or before ${END_DATE}`).toBeLessThanOrEqual(rangeEnd);
        });

        console.log(`✅ ${carts.length} carts returned within ${START_DATE} – ${END_DATE}`);
    });

    // ---------------------------------------------------------
    // GET - User Cart
    // ---------------------------------------------------------

    test('GET - User Cart @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_CART.replace('{userId}', String(USER_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get user cart should return 200').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'Response should be an array').toBeTruthy();
        expect(carts.length, `User ${USER_ID} should have at least one cart`).toBeGreaterThan(0);

        carts.forEach((cart: any) => {
            expect(cart.userId, `Cart ${cart.id} should belong to user ${USER_ID}`).toBe(USER_ID);
        });

        console.log(`✅ ${carts.length} carts returned for user ${USER_ID}`);
    });

    // ---------------------------------------------------------
    // GET - Carts with Limit
    // ---------------------------------------------------------

    test('GET - Carts with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get carts with limit should return 200').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'Response should be an array').toBeTruthy();
        expect(carts.length, `Exactly ${LIMIT} carts should be returned`).toBe(LIMIT);

        console.log(`✅ Limit of ${LIMIT} carts applied`);
    });

    // ---------------------------------------------------------
    // GET - Sort Carts Ascending
    // ---------------------------------------------------------

    test('GET - Sort Carts Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_SORTED.replace('{order}', 'asc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted carts request should return 200').toBe(200);

        const carts = await response.json();
        const ids: number[] = carts.map((cart: any) => cart.id);

        expect(ids.length, 'At least one cart should be returned').toBeGreaterThan(0);
        expect(ids, 'Cart IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));

        console.log('✅ Carts sorted in ascending order');
    });

    // ---------------------------------------------------------
    // GET - Sort Carts Descending
    // ---------------------------------------------------------

    test('GET - Sort Carts Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_SORTED.replace('{order}', 'desc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted carts request should return 200').toBe(200);

        const carts = await response.json();
        const ids: number[] = carts.map((cart: any) => cart.id);

        expect(ids.length, 'At least one cart should be returned').toBeGreaterThan(0);
        expect(ids, 'Cart IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));

        console.log('✅ Carts sorted in descending order');
    });

    // ---------------------------------------------------------
    // POST - Create Cart
    // ---------------------------------------------------------

    test('POST - Create Cart @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateCartPayload(USER_ID);

        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

        expect(response.status(), 'Create cart should return 201').toBe(201);

        const created = await response.json();

        expect(typeof created.id, 'A numeric cart ID should be returned').toBe('number');
        expect(created.userId, 'Returned userId should match the submitted userId').toBe(USER_ID);
        expect(created.products, 'Returned products should match the submitted products').toEqual(payload.products);

        console.log(`✅ Cart created with ID ${created.id}`);
    });

    // ---------------------------------------------------------
    // PUT - Update Cart
    // ---------------------------------------------------------

    test('PUT - Update Cart @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.UPDATE_CART.replace('{id}', String(CART_ID))}`;

        // Read the current cart so the update is guaranteed to change a quantity
        const currentResponse = await request.get(`${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID))}`);
        expect(currentResponse.status(), 'Get cart before update should return 200').toBe(200);
        const currentCart = await currentResponse.json();
        const firstProduct = currentCart.products[0];

        const payload = RandomDataUtil.generateUpdatedCartPayload(currentCart.userId);
        payload.products = [{ productId: firstProduct.productId, quantity: firstProduct.quantity + 1 }];

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Update cart should return 200').toBe(200);

        const updated = await response.json();

        expect(updated.id, 'Returned cart ID should match the requested ID').toBe(CART_ID);
        expect(updated.userId, 'Returned userId should match the submitted userId').toBe(payload.userId);
        expect(updated.products[0].productId, 'Updated product ID should match').toBe(firstProduct.productId);
        expect(updated.products[0].quantity, 'Product quantity should reflect the update')
            .toBe(firstProduct.quantity + 1);

        console.log(`✅ Cart ${CART_ID} quantity updated from ${firstProduct.quantity} to ${updated.products[0].quantity}`);
    });

    // ---------------------------------------------------------
    // DELETE - Delete Cart
    // ---------------------------------------------------------

    test('DELETE - Delete Cart @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_CART.replace('{id}', String(CART_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Delete cart should return 200').toBe(200);

        // For an existing cart the API returns the deleted record
        const deleted = await response.json();

        expect(deleted.id, 'Deleted cart ID should match the requested ID').toBe(CART_ID);

        console.log(`✅ Cart ${CART_ID} deleted`);
    });
});
