import { test, expect } from '@playwright/test';
import { SignUpPage } from '../pages/signup.pom';
import { faker } from '@faker-js/faker';

function generateTestAgent() {
    const phoneSuffix = faker.string.numeric(8);
    const phone = `017${phoneSuffix}`;

    const emailSuffix = faker.string.numeric(4);
    const email = `aonontojahan+${emailSuffix}@gmail.com`;

    const name = faker.person.fullName();
    const nid = faker.string.numeric(10);

    return { name, email, password: '1234', phone, nid, role: 'Agent' as const };
}

test('register new user with Agent role', { tag: '@smoke' }, async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    const testAgent = generateTestAgent();

    console.log('Registering agent:', testAgent);

    await signUpPage.goto();
    await signUpPage.register(testAgent);

    // Wait for registration to complete and check for success
    await expect(signUpPage.successMessage).toBeVisible({ timeout: 10000 });

    // Verify redirected to login page after successful registration
    await expect(page).toHaveURL('/login', { timeout: 10000 });
});