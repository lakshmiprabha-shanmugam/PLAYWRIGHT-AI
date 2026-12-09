/**
 * Test Suite: FakeStore JSON Schema Validation
 *
 * Tags: @master @regression @api
 *
 * Covers:
 * 1) Product response matches api/schemas/product_api_schema.json
 * 2) User response matches api/schemas/user_api_schema.json
 * 3) Cart response matches api/schemas/cart_api_schema.json
 */

import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Schema Validation API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
    const USER_ID = Number(process.env.USER_ID ?? 1);
    const CART_ID = Number(process.env.CART_ID ?? 1);

    // ---------------------------------------------------------
    // Product Response Schema
    // ---------------------------------------------------------

    test('Schema - Product Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get product by ID should return 200').toBe(200);

        const product = await response.json();
        const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');

        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(product);

        expect(isValid, `Product schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();

        console.log('✅ Product response matches the product schema');
    });

    // ---------------------------------------------------------
    // User Response Schema
    // ---------------------------------------------------------

    test('Schema - User Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get user by ID should return 200').toBe(200);

        const user = await response.json();
        const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');

        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(user);

        expect(isValid, `User schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();

        console.log('✅ User response matches the user schema');
    });

    // ---------------------------------------------------------
    // Cart Response Schema
    // ---------------------------------------------------------

    test('Schema - Cart Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get cart by ID should return 200').toBe(200);

        const cart = await response.json();
        const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');

        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(cart);

        expect(isValid, `Cart schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();

        console.log('✅ Cart response matches the cart schema');
    });
});
