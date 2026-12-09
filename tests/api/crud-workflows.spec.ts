/**
 * Test Suite: FakeStore End-to-End CRUD Workflows
 *
 * Tags: @master @e2e @api
 *
 * Each workflow runs create → update → delete inside ONE test,
 * using the ID returned by the create call for the update and delete calls.
 *
 * Note: FakeStore does not persist changes. Update/delete on a newly
 * generated ID still return 200, so the checks follow the API's real contract.
 */

import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import dotenv from 'dotenv';

dotenv.config();

test.describe('CRUD Workflow API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID ?? 1);

    // ---------------------------------------------------------
    // Product CRUD Workflow
    // ---------------------------------------------------------

    test('Workflow - Product CRUD @master @e2e @api', async ({ request }) => {

        let productId = 0;

        await test.step('1) Create a product', async () => {
            const payload = RandomDataUtil.generateProductPayload();

            const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

            expect(response.status(), 'Create product should return 201').toBe(201);

            const created = await response.json();

            expect(typeof created.id, 'A numeric product ID should be returned').toBe('number');
            expect(created, 'Response should contain the submitted product data').toMatchObject(payload);

            productId = created.id;
        });

        await test.step('2) Update the same product', async () => {
            const payload = RandomDataUtil.generateUpdatedProductPayload();
            const url = `${BASE_URL}${Routes.UPDATE_PRODUCT.replace('{id}', String(productId))}`;

            const response = await request.put(url, { data: payload });

            expect(response.status(), 'Update product should return 200').toBe(200);

            const updated = await response.json();

            expect(updated.id, 'Updated product ID should match the created ID').toBe(productId);
            expect(updated, 'Response should contain the updated values').toMatchObject(payload);
        });

        await test.step('3) Delete the same product', async () => {
            const url = `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', String(productId))}`;

            const response = await request.delete(url);

            expect(response.status(), 'Delete product should return 200').toBe(200);
        });

        console.log(`✅ Product CRUD workflow completed for product ID ${productId}`);
    });

    // ---------------------------------------------------------
    // User CRUD Workflow
    // ---------------------------------------------------------

    test('Workflow - User CRUD @master @e2e @api', async ({ request }) => {

        let userId = 0;

        await test.step('1) Create a user', async () => {
            const payload = RandomDataUtil.generateUserPayload();

            const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

            expect(response.status(), 'Create user should return 201').toBe(201);

            // The API contract for create user returns only the generated ID
            const created = await response.json();

            expect(typeof created.id, 'A numeric user ID should be returned').toBe('number');
            expect(created.id, 'Generated user ID should be positive').toBeGreaterThan(0);

            userId = created.id;
        });

        await test.step('2) Update the same user', async () => {
            const payload = RandomDataUtil.generateUserUpdatePayload();
            const url = `${BASE_URL}${Routes.UPDATE_USER.replace('{id}', String(userId))}`;

            const response = await request.put(url, { data: payload });

            expect(response.status(), 'Update user should return 200').toBe(200);

            const updated = await response.json();

            expect(updated, 'Response should contain the updated user information').toMatchObject(payload);
        });

        await test.step('3) Delete the same user', async () => {
            const url = `${BASE_URL}${Routes.DELETE_USER.replace('{id}', String(userId))}`;

            const response = await request.delete(url);

            expect(response.status(), 'Delete user should return 200').toBe(200);
        });

        console.log(`✅ User CRUD workflow completed for user ID ${userId}`);
    });

    // ---------------------------------------------------------
    // Cart CRUD Workflow
    // ---------------------------------------------------------

    test('Workflow - Cart CRUD @master @e2e @api', async ({ request }) => {

        let cartId = 0;
        let createdProducts: { productId: number; quantity: number }[] = [];

        await test.step('1) Create a cart', async () => {
            const payload = RandomDataUtil.generateCartPayload(USER_ID);

            const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

            expect(response.status(), 'Create cart should return 201').toBe(201);

            const created = await response.json();

            expect(typeof created.id, 'A numeric cart ID should be returned').toBe('number');
            expect(created.userId, 'Returned userId should match the submitted userId').toBe(USER_ID);
            expect(created.products, 'Returned products should match the submitted products').toEqual(payload.products);

            cartId = created.id;
            createdProducts = created.products;
        });

        await test.step('2) Update the product quantity in the same cart', async () => {
            const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
            const newQuantity = createdProducts[0].quantity + 1;
            payload.products = [{ productId: createdProducts[0].productId, quantity: newQuantity }];

            const url = `${BASE_URL}${Routes.UPDATE_CART.replace('{id}', String(cartId))}`;
            const response = await request.put(url, { data: payload });

            expect(response.status(), 'Update cart should return 200').toBe(200);

            const updated = await response.json();

            expect(updated.id, 'Updated cart ID should match the created ID').toBe(cartId);
            expect(updated.products[0].productId, 'Updated product ID should match').toBe(createdProducts[0].productId);
            expect(updated.products[0].quantity, 'Product quantity should reflect the update').toBe(newQuantity);
        });

        await test.step('3) Delete the same cart', async () => {
            const url = `${BASE_URL}${Routes.DELETE_CART.replace('{id}', String(cartId))}`;

            const response = await request.delete(url);

            expect(response.status(), 'Delete cart should return 200').toBe(200);
        });

        console.log(`✅ Cart CRUD workflow completed for cart ID ${cartId}`);
    });
});
