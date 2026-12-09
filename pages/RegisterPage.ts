import { Page, Locator } from '@playwright/test';
import { MyAccountPage } from './MyAccountPage';

export type RegistrationData = {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
};

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly hdrRegister: Locator;
    private readonly txtFirstName: Locator;
    private readonly txtLastName: Locator;
    private readonly txtEmail: Locator;
    private readonly txtTelephone: Locator;
    private readonly txtPassword: Locator;
    private readonly txtConfirmPassword: Locator;
    private readonly chkPrivacyPolicy: Locator;
    private readonly btnContinue: Locator;
    private readonly hdrPageTitle: Locator;
    private readonly lnkContinueToAccount: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators (verified on the live OpenCart storefront)
        this.hdrRegister = page.getByRole('heading', { level: 1, name: 'Register Account' });
        this.txtFirstName = page.getByLabel('First Name', { exact: true });
        this.txtLastName = page.getByLabel('Last Name', { exact: true });
        this.txtEmail = page.getByLabel('E-Mail', { exact: true });
        this.txtTelephone = page.getByLabel('Telephone', { exact: true });
        this.txtPassword = page.getByLabel('Password', { exact: true });
        this.txtConfirmPassword = page.getByLabel('Password Confirm', { exact: true });
        this.chkPrivacyPolicy = page.locator('input[name="agree"]');
        this.btnContinue = page.getByRole('button', { name: 'Continue' });
        this.hdrPageTitle = page.locator('#content h1');
        this.lnkContinueToAccount = page.locator('#content').getByRole('link', { name: 'Continue' });
    }

    /**
     * Verifies the registration page is displayed
     * @returns Promise<boolean> - true if the "Register Account" heading is visible
     */
    async isRegisterPageExists(): Promise<boolean> {
        try {
            await this.hdrRegister.waitFor();
            return await this.hdrRegister.isVisible();
        } catch (error) {
            console.log(`Error checking register page: ${error}`);
            return false;
        }
    }

    /**
     * Enters the first name
     * @param firstName - First name
     */
    async setFirstName(firstName: string): Promise<void> {
        await this.txtFirstName.fill(firstName);
    }

    /**
     * Enters the last name
     * @param lastName - Last name
     */
    async setLastName(lastName: string): Promise<void> {
        await this.txtLastName.fill(lastName);
    }

    /**
     * Enters the email address
     * @param email - Email address
     */
    async setEmail(email: string): Promise<void> {
        await this.txtEmail.fill(email);
    }

    /**
     * Enters the telephone number
     * @param telephone - Telephone number
     */
    async setTelephone(telephone: string): Promise<void> {
        await this.txtTelephone.fill(telephone);
    }

    /**
     * Enters the password
     * @param password - Password
     */
    async setPassword(password: string): Promise<void> {
        await this.txtPassword.fill(password);
    }

    /**
     * Enters the password confirmation
     * @param password - Password to confirm
     */
    async setConfirmPassword(password: string): Promise<void> {
        await this.txtConfirmPassword.fill(password);
    }

    /**
     * Ticks the Privacy Policy checkbox
     */
    async setPrivacyPolicy(): Promise<void> {
        await this.chkPrivacyPolicy.check();
    }

    /**
     * Submits the registration form
     */
    async clickContinue(): Promise<void> {
        await this.btnContinue.click();
    }

    /**
     * Fills all mandatory fields, accepts the Privacy Policy and submits the form
     * @param userData - Customer details to register
     */
    async completeRegistration(userData: RegistrationData): Promise<void> {
        try {
            await this.setFirstName(userData.firstName);
            await this.setLastName(userData.lastName);
            await this.setEmail(userData.email);
            await this.setTelephone(userData.telephone);
            await this.setPassword(userData.password);
            await this.setConfirmPassword(userData.password);
            await this.setPrivacyPolicy();
            await this.clickContinue();
            await this.page.waitForURL(/route=account\/success/, { waitUntil: 'domcontentloaded' });
        } catch (error) {
            console.log(`Error completing registration: ${error}`);
            throw error;
        }
    }

    /**
     * Reads the heading shown after submitting the registration form
     * @returns Promise<string> - e.g. "Your Account Has Been Created!"
     */
    async getConfirmationMsg(): Promise<string> {
        return (await this.hdrPageTitle.innerText()).trim();
    }

    /**
     * Clicks "Continue" on the account-created page
     * @returns Promise<MyAccountPage> - Instance of the My Account page
     */
    async clickContinueToMyAccount(): Promise<MyAccountPage> {
        await this.lnkContinueToAccount.click();
        await this.page.waitForURL(/route=account\/account/, { waitUntil: 'domcontentloaded' });
        return new MyAccountPage(this.page);
    }
}
