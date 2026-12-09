/**
 * Test Case: Login Flow (Data Driven using External Files)
 *
 * Tags: @master @datadriven @regression @web
 *
 * Steps (one independent test per data row, for each data file):
 * 1) Open the login page
 * 2) Enter the row's email and password (blank values stay blank)
 * 3) Submit the form
 * 4) expected = success -> verify the My Account page
 *    expected = failure -> verify the OpenCart warning message
 */

// using custom fixtures
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

type LoginRow = {
    testName: string;
    email: string;
    password: string;
    expected: string;
};

// OpenCart login-failure warnings (both verified on the live site).
// After 5 failed attempts for the same email within an hour, OpenCart shows the lockout warning instead.
const LOGIN_FAILURE_WARNINGS = [
    'Warning: No match for E-Mail Address and/or Password.',
    'Warning: Your account has exceeded allowed number of login attempts. Please try again in 1 hour.',
];

/**
 * Normalises a raw data record (JSON/CSV object) into a LoginRow.
 * Accepts either "testName" or "TestName"; missing or whitespace-only values become "".
 */
function toLoginRow(record: Record<string, unknown>): LoginRow {
    const text = (value: unknown): string => (value === undefined || value === null ? '' : String(value).trim());
    return {
        testName: text(record.testName ?? record.TestName),
        email: text(record.email),
        password: text(record.password),
        expected: text(record.expected).toLowerCase(),
    };
}

/**
 * readExcel returns rows as arrays (row 0 = headers); zip each row with the headers.
 */
function excelToRecords(rows: unknown[][]): Record<string, unknown>[] {
    const [headers, ...dataRows] = rows;
    return dataRows.map((row) =>
        Object.fromEntries((headers as string[]).map((header, index) => [header, row[index]]))
    );
}

const dataSources: { source: string; rows: LoginRow[] }[] = [
    { source: 'JSON', rows: (DataProvider.readJson('testdata/opencart_logindata.json') as Record<string, unknown>[]).map(toLoginRow) },
    { source: 'CSV', rows: (DataProvider.readCsv('testdata/opencart_logindata.csv') as Record<string, unknown>[]).map(toLoginRow) },
    { source: 'Excel', rows: excelToRecords(DataProvider.readExcel('testdata/opencart_logindata.xlsx') as unknown[][]).map(toLoginRow) },
];

for (const { source, rows } of dataSources) {
    test.describe(`Data-driven login (${source})`, () => {
        for (const row of rows) {
            test(`${source} - ${row.testName} @master @datadriven @regression @web`, async ({ homePage, loginPage, myAccountPage }) => {

                await test.step('1) Open the login page', async () => {
                    await homePage.clickMyAccount();
                    await homePage.clickLogin();
                    expect(await loginPage.isLoginPageExists(), 'Login page should be displayed').toBeTruthy();
                });

                await test.step(`2) Log in with "${row.email || '<blank>'}"`, async () => {
                    await loginPage.login(row.email, row.password);
                });

                await test.step(`3) Verify the result is "${row.expected}"`, async () => {
                    if (row.expected === 'success') {
                        expect(await myAccountPage.isMyAccountPageExists(), 'Login should succeed and open My Account').toBeTruthy();
                    } else {
                        // Includes blank email/password: OpenCart shows the same "No match" warning (verified on the live site)
                        expect(LOGIN_FAILURE_WARNINGS, 'Login should fail with an OpenCart login warning')
                            .toContain(await loginPage.getLoginErrorMessage());
                        expect(await loginPage.isLoginPageExists(), 'Customer should stay on the login page').toBeTruthy();
                    }
                });

                console.log(`✅ ✔️ [${source}] ${row.testName} -> ${row.expected}`);
            });
        }
    });
}
