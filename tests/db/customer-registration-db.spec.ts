/**
 * Test Case: Customer Registration – UI + Admin + MySQL Validation
 *
 * Tags: @master @db @e2e
 *
 * Steps:
 * 1) Register a new customer with unique data through the local OpenCart storefront
 * 2) Log in to the Admin Portal, search the customer by email and verify the list row and the edit form
 * 3) Query oc_customer by email and verify firstname, lastname, email, status and date_added
 * 4) Clean up: delete the customer rows the test created
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { RegistrationData } from '../../pages/RegisterPage';
import { executeQuery } from '../../utils/dbClient';
import dotenv from 'dotenv';

dotenv.config();

// Storefront + Admin Portal + DB in one test takes ~25s alone and exceeds 30s when the suite runs in parallel.
// Set at file level so the extra time also covers the homePage/adminLoginPage fixtures.
test.describe.configure({ timeout: 90_000 });

// The DB test runs against the local OpenCart storefront, not the default WEB_APP_URL
test.use({ appUrl: process.env.LOCAL_APP_URL as string });

// The default customer group needs no approval, so a new customer is enabled straight away
const EXPECTED_DB_STATUS = 1;
const EXPECTED_ADMIN_STATUS = 'Enabled';

type CustomerRow = {
    customer_id: number;
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added: Date | null;
};

test('Customer registration UI + Admin + DB validation @master @db @e2e', async ({
    homePage,
    registerPage,
    adminLoginPage,
    adminDashboardPage,
    adminCustomerListPage,
    adminCustomerFormPage,
}) => {
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? '';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '';

    // Unique customer data for every run
    const customer: RegistrationData = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `${Date.now()}_${RandomDataUtil.getEmail()}`.toLowerCase(),
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(),
    };

    try {
        await test.step('1) Register the customer through the storefront', async () => {
            expect(await homePage.isHomePageExists(), 'Storefront home page should be displayed').toBeTruthy();

            await homePage.clickMyAccount();
            await homePage.clickRegister();
            expect(await registerPage.isRegisterPageExists(), 'Registration page should be displayed').toBeTruthy();

            await registerPage.completeRegistration(customer);

            const confirmation = await registerPage.getConfirmationMsg();
            expect(confirmation, 'Registration should show the account-created confirmation')
                .toBe('Your Account Has Been Created!');
        });

        await test.step('2) Verify the customer in the Admin Portal', async () => {
            expect(ADMIN_USERNAME, 'ADMIN_USERNAME must be set in .env').toBeTruthy();
            expect(ADMIN_PASSWORD, 'ADMIN_PASSWORD must be set in .env').toBeTruthy();

            expect(await adminLoginPage.isAdminLoginPageExists(), 'Admin login page should be displayed').toBeTruthy();
            await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
            expect(await adminDashboardPage.isDashboardPageExists(), 'Admin dashboard should be displayed after login').toBeTruthy();

            await adminDashboardPage.navigateToCustomers();
            expect(await adminCustomerListPage.isCustomerListPageExists(), 'Customers list should be displayed').toBeTruthy();

            await adminCustomerListPage.filterByEmail(customer.email);
            expect(await adminCustomerListPage.getCustomerCount(customer.email),
                'Exactly one customer should be listed for the registered email').toBe(1);

            const row = await adminCustomerListPage.getCustomerRowDetails(customer.email);
            expect(row.customerName, 'Admin list: customer name should match')
                .toBe(`${customer.firstName} ${customer.lastName}`);
            expect(row.email, 'Admin list: email should match').toBe(customer.email);
            expect(row.status, 'Admin list: status should match').toBe(EXPECTED_ADMIN_STATUS);

            await adminCustomerListPage.clickEditCustomer(customer.email);
            expect(await adminCustomerFormPage.isCustomerFormPageExists(), 'Edit Customer form should be displayed').toBeTruthy();

            expect(await adminCustomerFormPage.getFirstName(), 'Admin form: first name should match').toBe(customer.firstName);
            expect(await adminCustomerFormPage.getLastName(), 'Admin form: last name should match').toBe(customer.lastName);
            expect(await adminCustomerFormPage.getEmail(), 'Admin form: email should match').toBe(customer.email);
            expect(await adminCustomerFormPage.getStatus(), 'Admin form: status should match').toBe(EXPECTED_ADMIN_STATUS);
        });

        await test.step('3) Verify the customer in the oc_customer table', async () => {
            const rows = (await executeQuery(
                'SELECT customer_id, firstname, lastname, email, status, date_added FROM oc_customer WHERE email = ?',
                [customer.email],
            )) as CustomerRow[];

            expect(rows.length, 'Exactly one oc_customer record should exist for the registered email').toBe(1);

            const dbCustomer = rows[0];
            expect(dbCustomer.firstname, 'DB: firstname should match').toBe(customer.firstName);
            expect(dbCustomer.lastname, 'DB: lastname should match').toBe(customer.lastName);
            expect(dbCustomer.email, 'DB: email should match').toBe(customer.email);
            expect(dbCustomer.status, 'DB: status should match the registration status').toBe(EXPECTED_DB_STATUS);
            expect(dbCustomer.date_added, 'DB: date_added should be set').toBeInstanceOf(Date);
            expect(Number.isNaN(dbCustomer.date_added!.getTime()), 'DB: date_added should be a valid date').toBeFalsy();
        });
    } finally {
        await test.step('4) Clean up the customer created by this test', async () => {
            await executeQuery(
                'DELETE FROM oc_customer_ip WHERE customer_id IN (SELECT customer_id FROM oc_customer WHERE email = ?)',
                [customer.email],
            );
            await executeQuery('DELETE FROM oc_customer WHERE email = ?', [customer.email]);
        });
    }

    console.log(`✅ ✔️ Customer ${customer.email} verified in the storefront, Admin Portal and oc_customer`);
});
