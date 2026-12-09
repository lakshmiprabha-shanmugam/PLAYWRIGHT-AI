/**
 * Test Suite: FakeStore Users API
 *
 * Tags: @master @sanity @regression @api
 *
 * Covers:
 * 1) Get all users
 * 2) Get user by ID
 * 3) Get users with limit
 * 4) Sort users ascending / descending
 * 5) Create / Update / Delete user
 */

import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Users API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);

    // ---------------------------------------------------------
    // GET - All Users
    // ---------------------------------------------------------

    test('GET - All Users @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

        expect(response.status(), 'Get all users should return 200').toBe(200);

        const users = await response.json();

        expect(Array.isArray(users), 'Response should be an array').toBeTruthy();
        expect(users.length, 'At least one user should be returned').toBeGreaterThan(0);

        users.forEach((user: any) => {
            expect(typeof user.id, `id should be a number for user ${JSON.stringify(user.username)}`).toBe('number');
            expect(user.email, `email should look like an email for user ${user.id}`).toContain('@');
            expect(typeof user.username, `username should be a string for user ${user.id}`).toBe('string');
        });

        console.log(`✅ ${users.length} users returned`);
    });

    // ---------------------------------------------------------
    // GET - User by ID
    // ---------------------------------------------------------

    test('GET - User by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get user by ID should return 200').toBe(200);

        const user = await response.json();

        expect(user.id, 'Returned user ID should match the requested ID').toBe(USER_ID);
        expect(user.email, 'email should look like an email').toContain('@');
        expect(typeof user.username, 'username should be a string').toBe('string');
        expect(typeof user.name.firstname, 'name.firstname should be a string').toBe('string');
        expect(typeof user.name.lastname, 'name.lastname should be a string').toBe('string');

        console.log(`✅ User ${USER_ID} returned correctly`);
    });

    // ---------------------------------------------------------
    // GET - Users with Limit
    // ---------------------------------------------------------

    test('GET - Users with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;
        const response = await request.get(url);

        expect(response.status(), 'Get users with limit should return 200').toBe(200);

        const users = await response.json();

        expect(Array.isArray(users), 'Response should be an array').toBeTruthy();
        expect(users.length, `Exactly ${LIMIT} users should be returned`).toBe(LIMIT);

        console.log(`✅ Limit of ${LIMIT} users applied`);
    });

    // ---------------------------------------------------------
    // GET - Sort Users Ascending
    // ---------------------------------------------------------

    test('GET - Sort Users Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_SORTED.replace('{order}', 'asc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted users request should return 200').toBe(200);

        const users = await response.json();
        const ids: number[] = users.map((user: any) => user.id);

        expect(ids.length, 'At least one user should be returned').toBeGreaterThan(0);
        expect(ids, 'User IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));

        console.log('✅ Users sorted in ascending order');
    });

    // ---------------------------------------------------------
    // GET - Sort Users Descending
    // ---------------------------------------------------------

    test('GET - Sort Users Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_SORTED.replace('{order}', 'desc')}`;
        const response = await request.get(url);

        expect(response.status(), 'Sorted users request should return 200').toBe(200);

        const users = await response.json();
        const ids: number[] = users.map((user: any) => user.id);

        expect(ids.length, 'At least one user should be returned').toBeGreaterThan(0);
        expect(ids, 'User IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));

        console.log('✅ Users sorted in descending order');
    });

    // ---------------------------------------------------------
    // POST - Create User
    // ---------------------------------------------------------

    test('POST - Create User @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUserPayload();

        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

        expect(response.status(), 'Create user should return 201').toBe(201);

        // The API contract for create user returns only the generated ID
        const created = await response.json();

        expect(typeof created.id, 'A numeric user ID should be returned').toBe('number');
        expect(created.id, 'Generated user ID should be positive').toBeGreaterThan(0);

        console.log(`✅ User created with ID ${created.id}`);
    });

    // ---------------------------------------------------------
    // PUT - Update User
    // ---------------------------------------------------------

    test('PUT - Update User @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUserUpdatePayload();
        const url = `${BASE_URL}${Routes.UPDATE_USER.replace('{id}', String(USER_ID))}`;

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Update user should return 200').toBe(200);

        const updated = await response.json();

        expect(updated, 'Response should contain the updated values').toMatchObject(payload);
        expect(updated.username, 'Username should carry the update prefix').toMatch(/^updated-/);

        console.log(`✅ User ${USER_ID} updated`);
    });

    // ---------------------------------------------------------
    // DELETE - Delete User
    // ---------------------------------------------------------

    test('DELETE - Delete User @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_USER.replace('{id}', String(USER_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Delete user should return 200').toBe(200);

        // For an existing user the API returns the deleted record
        const deleted = await response.json();

        expect(deleted.id, 'Deleted user ID should match the requested ID').toBe(USER_ID);

        console.log(`✅ User ${USER_ID} deleted`);
    });
});
