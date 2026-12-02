
import { test, expect } from '@playwright/test';

const selectors = {
  name: 'body > div.au-backdrop > form > label:nth-child(2) > div > input',
  phone: 'body > div.au-backdrop > form > label:nth-child(3) > div > input',
  email: 'body > div.au-backdrop > form > label:nth-child(4) > div > input[type=email]',
  password: 'body > div.au-backdrop > form > div.au-label > div > input[type=password]',
  createAccount: 'button.au-primary[type="submit"]',
  terms: 'body > div.au-backdrop > form > label.au-check > input[type=checkbox]',
};

test('CampusPe homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/CampusPe/i);
  await expect(page.getByText('Colleges', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Employers', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Jobs', { exact: true }).first()).toBeVisible();
});

test.describe('CampusPe Candidate Registration Validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByText('Sign Up', { exact: true }).first().click();
    await page.getByText('Candidate', { exact: true }).click();

    await expect(
      page.getByRole('heading', { name: 'Create Account' })
    ).toBeVisible();
  });

  test('Registration fields are visible', async ({ page }) => {
    await expect(page.locator(selectors.name)).toBeVisible();
    await expect(page.locator(selectors.phone)).toBeVisible();
    await expect(page.locator(selectors.email)).toBeVisible();
    await expect(page.locator(selectors.password)).toBeVisible();
    await expect(page.locator(selectors.terms)).toBeVisible();
  });

  test('Empty registration form button state', async ({ page }) => {
    const button = page.locator(selectors.createAccount);

    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
  });

  test('Invalid email format is rejected', async ({ page }) => {
    await page.locator(selectors.email).fill('abc@');
    await page.locator(selectors.email).blur();

    await expect(page.locator(selectors.email))
      .toHaveJSProperty('validity.valid', false);
  });

  test('Weak password shows validation requirements immediately', async ({ page }) => {
    await page.locator(selectors.password).fill('123');

    await expect(page.getByText(/at least 8 characters/i)).toBeVisible();
    await expect(page.getByText(/uppercase letter/i)).toBeVisible();
    await expect(page.getByText(/lowercase letter/i)).toBeVisible();
    await expect(page.getByText(/special character/i)).toBeVisible();
  });

  test('Password missing lowercase, number and special character is rejected', async ({ page }) => {
    await page.locator(selectors.password).fill('ABCDEFGH');

    await expect(page.getByText(/lowercase letter/i)).toBeVisible();
    await expect(page.getByText(/number/i)).toBeVisible();
    await expect(page.getByText(/special character/i)).toBeVisible();
  });

  test('Strong password satisfies password requirements', async ({ page }) => {
    await page.locator(selectors.password).fill('Rakshita@123');

    await expect(page.getByText(/at least 8 characters/i)).toHaveCount(0);
    await expect(page.getByText(/uppercase letter/i)).toHaveCount(0);
    await expect(page.getByText(/lowercase letter/i)).toHaveCount(0);
    await expect(page.getByText(/number/i)).toHaveCount(0);
    await expect(page.getByText(/special character/i)).toHaveCount(0);
  });

  test('Password maximum length is 64 characters', async ({ page }) => {
    await page.locator(selectors.password).fill('A'.repeat(65));

    await expect(page.locator(selectors.password))
      .toHaveJSProperty('value', 'A'.repeat(64));
  });

});

const signInSelectors = {
  email: 'body > div.au-backdrop > form > div.si-fields > label:nth-child(1) > div > input[type=email]',
  password: 'body > div.au-backdrop > form > div.si-fields > label:nth-child(2) > div > input[type=password]',
  button: 'body > div.au-backdrop > form > div.si-fields > button',
};

test.describe('CampusPe Sign In Validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByText('Sign In', { exact: true }).first().click();

    await expect(page.locator(signInSelectors.email)).toBeVisible();
    await expect(page.locator(signInSelectors.password)).toBeVisible();
  });

  test('Empty sign-in form keeps button disabled', async ({ page }) => {
    await expect(page.locator(signInSelectors.button)).toBeDisabled();
  });

  test('Invalid email format is rejected', async ({ page }) => {
    await page.locator(signInSelectors.email).fill('abc@');
    await page.locator(signInSelectors.password).fill('DummyPass@123');

    await expect(page.locator(signInSelectors.email))
      .toHaveJSProperty('validity.valid', false);

    await expect(page.locator(signInSelectors.button)).toBeDisabled();
  });

  test('Unregistered credentials show incorrect login message', async ({ page }) => {
    await page.locator(signInSelectors.email).fill('unregistered.qa@example.com');
    await page.locator(signInSelectors.password).fill('DummyPass@123');

    await expect(page.locator(signInSelectors.button)).toBeEnabled();
    await page.locator(signInSelectors.button).click();

    await expect(
      page.getByText('Email or password is incorrect.', { exact: true })
    ).toBeVisible();
  });

});
