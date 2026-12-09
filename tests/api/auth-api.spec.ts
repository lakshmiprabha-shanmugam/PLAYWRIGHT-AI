/**
 * Test Suite: FakeStore Authentication API
 *
 * Tags: @master @sanity @regression @api
 *
 * Covers:
 * 1) Successful login returns 201 and a non-empty token
 * 2) Invalid login returns 401 with the expected error message
 */

import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import dotenv from 'dotenv';

// override: true — on Windows the OS already defines USERNAME (the logged-in user),
// which would otherwise win over the API USERNAME defined in .env.
dotenv.config({ override: true });

test.describe('Auth API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USERNAME = process.env.USERNAME ?? '';
    const PASSWORD = process.env.PASSWORD ?? '';

    // ---------------------------------------------------------
    // POST - Successful Login
    // ---------------------------------------------------------

    test('POST - Successful Login @master @sanity @api', async ({ request }) => {

        expect(USERNAME, 'USERNAME must be set in .env').toBeTruthy();
        expect(PASSWORD, 'PASSWORD must be set in .env').toBeTruthy();

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username: USERNAME, password: PASSWORD },
        });

        expect(response.status(), 'Valid login should return 201').toBe(201);

        const responseBody = await response.json();

        expect(responseBody, 'Login response should contain a token').toHaveProperty('token');
        expect(typeof responseBody.token, 'Token should be a string').toBe('string');
        expect(responseBody.token.trim().length, 'Token should not be empty').toBeGreaterThan(0);

        console.log('✅ Successful login returned an authentication token');
    });

    // ---------------------------------------------------------
    // POST - Invalid Login
    // ---------------------------------------------------------

    test('POST - Invalid Login @master @regression @api', async ({ request }) => {

        const invalidCredentials = RandomDataUtil.generateInvalidLoginPayload();

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: invalidCredentials,
        });

        expect(response.status(), 'Invalid login should return 401').toBe(401);

        // The API returns the error as plain text, not JSON
        const errorMessage = await response.text();

        expect(errorMessage, 'Invalid login should return the expected error message')
            .toBe('username or password is incorrect');

        console.log('✅ Invalid login was rejected with the expected error');
    });
});
