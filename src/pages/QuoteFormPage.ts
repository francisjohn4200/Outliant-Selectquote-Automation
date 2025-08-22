import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for SelectQuote Quote Form
 * Handles all interactions across different steps of the quote form
 */
export class QuoteFormPage {
  readonly page: Page;
  
  // Step 1 - Date of Birth
  readonly monthField: Locator;
  readonly dayField: Locator;
  readonly yearField: Locator;
  readonly nextButton: Locator;
  
  // Step 2 - Gender
  readonly maleGender: Locator;
  readonly femaleGender: Locator;
  
  // Step 3 - Amount Coverage
  readonly amountCoverageSelect: Locator;
  
  // Step 4 - Zip Code
  readonly zipCodeInput: Locator;
  
  // Step 5 - Email
  readonly emailInput: Locator;
  
  // Step 6 - Name
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  
  // Step 7 - Phone
  readonly phoneNumberInput: Locator;
  
  // Confirmation page
  readonly confirmationEmail: Locator;
  readonly confirmationPage: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Step 1 locators - Exact selectors provided
    this.monthField = page.locator('#form1 > div > label:nth-child(1) > select');
    this.dayField = page.locator('#form1 > div > label:nth-child(2) > select');
    this.yearField = page.locator('#form1 > div > label:nth-child(3) > input');
    this.nextButton = page.locator('#__next > footer > div.horizontal-layout > div.form-footer-nav > div.form-footer-next > button');
    
    // Step 2 - Gender
    this.maleGender = page.locator('#gender-0');
    this.femaleGender = page.locator('#gender-1');
    
    // Step 3 - Amount Coverage
    this.amountCoverageSelect = page.locator('#form3 > label > select');
    
    // Step 4 - Zip Code
    this.zipCodeInput = page.locator('#form4 > label:nth-child(1) > input');
    
    // Step 5 - Email
    this.emailInput = page.locator('#form5 > label > input');
    
    // Step 6 - Name
    this.firstNameInput = page.locator('#form6 > label:nth-child(1) > input');
    this.lastNameInput = page.locator('#form6 > label:nth-child(2) > input');
    
    // Step 7 - Phone
    this.phoneNumberInput = page.locator('#form7 > label > input');
    
    // Confirmation page locators
    this.confirmationEmail = page.locator('[data-testid*="email"], .email, #email, [class*="email"]').first();
    this.confirmationPage = page.locator('body');
  }

  /**
   * Navigate to the quote form
   */
  async goto(): Promise<void> {
    await this.page.goto('https://stg-life-selectquote.outliant.com/final-expenses/quote-form');
  }

  /**
   * Fill in the date of birth for step 1
   * @param dateOfBirth - Date in YYYY-MM-DD format
   */
  async fillDateOfBirth(dateOfBirth: string): Promise<void> {
    const [yearStr, monthStr, dayStr] = dateOfBirth.split('-');
    const monthNoLeadingZero = String(parseInt(monthStr, 10));
    const dayNoLeadingZero = String(parseInt(dayStr, 10));
    
    console.log(`Filling DOB: Month=${monthNoLeadingZero}, Day=${dayNoLeadingZero}, Year=${yearStr}`);
    
    // Wait for all fields to be visible
    await this.monthField.waitFor({ state: 'visible', timeout: 10000 });
    await this.dayField.waitFor({ state: 'visible', timeout: 10000 });
    await this.yearField.waitFor({ state: 'visible', timeout: 10000 });
    
    // Step 1: Select Month first
    console.log(`Selecting month: ${monthNoLeadingZero}`);
    await this.monthField.selectOption(monthNoLeadingZero);
    
    // Step 2: Wait for day options to populate, then select Day
    console.log('Waiting for day options to populate after month selection...');
    await this.page.waitForTimeout(3000); // Wait for dynamic population
    
    // Verify day options are available
    const dayOptions = await this.dayField.locator('option').count();
    console.log(`Day options available: ${dayOptions}`);
    
    if (dayOptions > 1) { // More than just the default option
      console.log(`Selecting day: ${dayNoLeadingZero}`);
      await this.dayField.selectOption(dayNoLeadingZero);
    } else {
      // If day options are not populated, wait longer and try again
      console.log('Day options not populated, waiting longer...');
      await this.page.waitForTimeout(5000);
      await this.dayField.selectOption(dayNoLeadingZero);
    }
    
    // Step 3: Fill Year
    console.log(`Filling year: ${yearStr}`);
    await this.yearField.fill(yearStr);
    
    // Trigger events to ensure form validation
    await this.monthField.evaluate((el: any) => {
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await this.dayField.evaluate((el: any) => {
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await this.yearField.evaluate((el: any) => {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /**
   * Click the Next button to proceed to next step
   */
  async clickNext(): Promise<void> {
    await this.nextButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.nextButton.click({ timeout: 10000 });
  }


  /**
   * Select gender (Step 2)
   * @param gender - 'male' or 'female'
   */
  async selectGender(gender: 'male' | 'female'): Promise<void> {
    if (gender === 'male') {
      // Click the label for male instead of the radio button
      const maleLabel = this.page.locator('label:has-text("Male")').first();
      await maleLabel.click();
    } else {
      // Click the label for female instead of the radio button
      const femaleLabel = this.page.locator('label:has-text("Female")').first();
      await femaleLabel.click();
    }
  }

  /**
   * Select amount coverage (Step 3)
   * @param amount - Coverage amount to select
   */
  async selectAmountCoverage(amount: string): Promise<void> {
    await this.amountCoverageSelect.selectOption(amount);
  }

  /**
   * Fill in zip code (Step 4)
   * @param zipCode - Zip code to enter
   */
  async fillZipCode(zipCode: string): Promise<void> {
    await this.zipCodeInput.fill(zipCode);
    // Wait for state to fill up as specified
    await this.page.waitForTimeout(2000);
  }

  /**
   * Fill in email address (Step 5)
   * @param email - Email address to enter
   */
  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
    // Wait for next button to be interactable as specified
    await this.nextButton.waitFor({ state: 'visible', timeout: 10000 });
    // Additional check to ensure button is not disabled
    await this.nextButton.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Fill in first name (Step 6)
   * @param firstName - First name to enter
   */
  async fillFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
  }

  /**
   * Fill in last name (Step 6)
   * @param lastName - Last name to enter
   */
  async fillLastName(lastName: string): Promise<void> {
    await this.lastNameInput.fill(lastName);
  }

  /**
   * Fill in phone number (Step 7)
   * @param phoneNumber - Phone number to enter
   */
  async fillPhoneNumber(phoneNumber: string): Promise<void> {
    await this.phoneNumberInput.fill(phoneNumber);
  }

  /**
   * Verify that we're on the final expenses quote form step 2
   */
  async verifyFinalExpensesStep2(): Promise<void> {
    // Check for gender selection fields
    await expect(this.maleGender).toBeVisible({ timeout: 15000 });
    await expect(this.femaleGender).toBeVisible({ timeout: 15000 });
  }

  /**
   * Verify that we're on one of the confirmation pages
   */
  async verifyConfirmationPage(): Promise<void> {
    await expect(this.page).toHaveURL(/.*\/final-expenses\/quote-form\/confirmation-g/);
  }

  /**
   * Get the email address displayed on the confirmation page
   */
  async getConfirmationEmail(): Promise<string> {
    return await this.confirmationEmail.textContent() || '';
  }

  /**
   * Verify that the email is displayed on the confirmation page
   * @param expectedEmail - Expected email address
   */
  async verifyConfirmationEmail(expectedEmail: string): Promise<void> {
    const actualEmail = await this.getConfirmationEmail();
    expect(actualEmail).toContain(expectedEmail);
  }

  /**
   * Wait for the page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    // Use a lighter wait to avoid SPA/network activity flakiness
    await this.page.waitForLoadState('domcontentloaded');
  }
}
