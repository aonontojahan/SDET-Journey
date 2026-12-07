import { type Locator, type Page } from '@playwright/test';

export class SignUpPage {
    readonly page: Page;
    readonly url = '/register';

    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly phoneInput: Locator;
    readonly nidInput: Locator;
    readonly roleDropdown: Locator;
    readonly registerButton: Locator;
    readonly errorAlert: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.nameInput = page.getByPlaceholder('Enter your full name');
        this.emailInput = page.getByPlaceholder('yourname@gmail.com');
        this.passwordInput = page.getByPlaceholder('Minimum 4 characters');
        this.phoneInput = page.getByPlaceholder('11-digit phone number (e.g. 01XXXXXXXXX)');
        this.nidInput = page.getByPlaceholder('7–13 digit NID number');
        // Role dropdown - find by label text in MUI FormControl
        const formControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Account Type (Role)' });
        this.roleDropdown = formControl.getByRole('combobox');
        this.registerButton = page.getByRole('button', { name: 'Create Account →' });
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
        // Exact success message from the page
        this.successMessage = page.getByText('Registration successful. Your account is pending approval by an admin.');
    }

    async goto() {
        await this.page.goto(this.url);
    }

    async register(userData: {
        name: string;
        email: string;
        password: string;
        phone: string;
        nid: string;
        role: 'Agent' | 'Customer' | 'Merchant';
    }) {
        await this.nameInput.fill(userData.name);
        await this.emailInput.fill(userData.email);
        await this.passwordInput.fill(userData.password);
        await this.phoneInput.fill(userData.phone);
        await this.nidInput.fill(userData.nid);
        await this.roleDropdown.click();
        // Options have emoji prefix: 🏪 Agent, 👤 Customer, 🏢 Merchant
        const roleOption = userData.role === 'Agent' ? '🏪 Agent'
            : userData.role === 'Customer' ? '👤 Customer'
            : '🏢 Merchant';
        await this.page.getByRole('option', { name: roleOption, exact: true }).click();
        await this.registerButton.click();
    }
}