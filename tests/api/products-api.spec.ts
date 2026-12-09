/**
 * Test Suite: FakeStore Products API
 *
 * Tags: @master @sanity @regression @api
 *
 * Covers:
 * 1) Get all products
 * 2) Get product by ID
 * 3) Get products with limit
 * 4) Sort products ascending / descending
 * 5) Get all categories
 * 6) Get products by category
 * 7) Create / Update / Delete product
 */

import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Products API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);
    const CATEGORY = 'electronics';

    // ---------------------------------------------------------
    // GET - All Products
    // ---------------------------------------------------------

    test('GET - All Products @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

        expect(response.status(), 'Get all products should return 200').toBe(200);

        const products = await response.json();

        expect(Array.isArray(products), 'Response should be an array').toBeTruthy();
        expect(products.length, 'At least one product should be returned').toBeGreaterThan(0);

        products.forEach((product: any) => {
            expect(typeof product.id, `id should be a number for ${JSON.stringify(product)}`).toBe('number');
            expect(typeof product.title, `title should be a string for product ${product.id}`).toBe('string');
            expect(product.title.length, `title should not be empty for product ${product.id}`).toBeGreaterThan(0);
            expect(typeof product.price, `price should be a number for product ${product.id}`).toBe('number');
            expect(product.price, `price should be positive for product ${product.id}`).toBeGreaterThan(0);
            expect(typeof product.category, `category should be a string for product ${product.id}`).toBe('string');
            expect(product.image, `image should be a URL for product ${product.id}`).toMatch(/^https?:\/\//);
        });

        console.log(`✅ ${products.length} products returned with the expected structure`);
    });

    // ---------------------------------------------------------
    // GET - Product by ID
    // ---------------------------------------------------------

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get product by ID should return 200').toBe(200);

        const product = await response.json();

        expect(product.id, 'Returned product ID should match the requested ID').toBe(PRODUCT_ID);
        expect(typeof product.title, 'title should be a string').toBe('string');
        expect(product.title.length, 'title should not be empty').toBeGreaterThan(0);
        expect(typeof product.price, 'price should be a number').toBe('number');
        expect(typeof product.description, 'description should be a string').toBe('string');
        expect(typeof product.category, 'category should be a string').toBe('string');
        expect(product.image, 'image should be a URL').toMatch(/^https?:\/\//);
        expect(typeof product.rating.rate, 'rating.rate should be a number').toBe('number');
        expect(typeof product.rating.count, 'rating.count should be a number').toBe('number');

        console.log(`✅ Product ${PRODUCT_ID} returned correctly`);
    });

    // ---------------------------------------------------------
    // GET - Products with Limit
    // ---------------------------------------------------------

    test('GET - Products with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get products with limit should return 200').toBe(200);

        const products = await response.json();

        expect(Array.isArray(products), 'Response should be an array').toBeTruthy();
        expect(products.length, `Exactly ${LIMIT} products should be returned`).toBe(LIMIT);

        console.log(`✅ Limit of ${LIMIT} products applied`);
    });

    // ---------------------------------------------------------
    // GET - Sort Products Ascending
    // ---------------------------------------------------------

    test('GET - Sort Products Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted products request should return 200').toBe(200);

        const products = await response.json();
        const ids: number[] = products.map((product: any) => product.id);

        expect(ids.length, 'At least one product should be returned').toBeGreaterThan(0);
        expect(ids, 'Product IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));

        console.log('✅ Products sorted in ascending order');
    });

    // ---------------------------------------------------------
    // GET - Sort Products Descending
    // ---------------------------------------------------------

    test('GET - Sort Products Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted products request should return 200').toBe(200);

        const products = await response.json();
        const ids: number[] = products.map((product: any) => product.id);

        expect(ids.length, 'At least one product should be returned').toBeGreaterThan(0);
        expect(ids, 'Product IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));

        console.log('✅ Products sorted in descending order');
    });

    // ---------------------------------------------------------
    // GET - All Categories
    // ---------------------------------------------------------

    test('GET - All Product Categories @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

        expect(response.status(), 'Get categories should return 200').toBe(200);

        const categories = await response.json();

        expect(Array.isArray(categories), 'Response should be an array').toBeTruthy();
        expect(categories.length, 'Category list should not be empty').toBeGreaterThan(0);

        categories.forEach((category: any) => {
            expect(typeof category, 'Each category should be a string').toBe('string');
        });

        console.log(`✅ Categories returned: ${categories.join(', ')}`);
    });

    // ---------------------------------------------------------
    // GET - Products by Category
    // ---------------------------------------------------------

    test('GET - Products by Category @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(CATEGORY))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get products by category should return 200').toBe(200);

        const products = await response.json();

        expect(Array.isArray(products), 'Response should be an array').toBeTruthy();
        expect(products.length, `At least one '${CATEGORY}' product should be returned`).toBeGreaterThan(0);

        products.forEach((product: any) => {
            expect(product.category, `Product ${product.id} should belong to '${CATEGORY}'`).toBe(CATEGORY);
        });

        console.log(`✅ ${products.length} '${CATEGORY}' products returned`);
    });

    // ---------------------------------------------------------
    // POST - Create Product
    // ---------------------------------------------------------

    test('POST - Create Product @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateProductPayload();

        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

        expect(response.status(), 'Create product should return 201').toBe(201);

        const created = await response.json();

        expect(typeof created.id, 'A numeric product ID should be returned').toBe('number');
        expect(created, 'Response should contain the submitted product data').toMatchObject(payload);

        console.log(`✅ Product created with ID ${created.id}`);
    });

    // ---------------------------------------------------------
    // PUT - Update Product
    // ---------------------------------------------------------

    test('PUT - Update Product @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const url = `${BASE_URL}${Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Update product should return 200').toBe(200);

        const updated = await response.json();

        expect(updated.id, 'Returned product ID should match the requested ID').toBe(PRODUCT_ID);
        expect(updated, 'Response should contain the updated values').toMatchObject(payload);

        console.log(`✅ Product ${PRODUCT_ID} updated`);
    });

    // ---------------------------------------------------------
    // DELETE - Delete Product
    // ---------------------------------------------------------

    test('DELETE - Delete Product @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Delete product should return 200').toBe(200);

        // For an existing product the API returns the deleted record
        const deleted = await response.json();

        expect(deleted.id, 'Deleted product ID should match the requested ID').toBe(PRODUCT_ID);

        console.log(`✅ Product ${PRODUCT_ID} deleted`);
    });
});
