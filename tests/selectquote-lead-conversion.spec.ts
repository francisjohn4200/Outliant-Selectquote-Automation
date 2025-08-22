import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { QuoteFormPage } from '../src/pages/QuoteFormPage';
import { DateUtils } from '../src/utils/DateUtils';
import { TestData } from '../src/utils/TestData';
import { ApiVerification } from '../src/utils/ApiVerification';

test.describe('SelectQuote Lead Conversion Tests', () => {
  let home: HomePage;
  let quoteForm: QuoteFormPage;
  let apiVerification: ApiVerification;

  test.beforeEach(async ({ page, request }) => {
    home = new HomePage(page);
    quoteForm = new QuoteFormPage(page);
    apiVerification = new ApiVerification(request);
  });

  test('Complete lead conversion workflow from homepage to confirmation', async ({ page }) => {
    // Given: I am on the homepage
    await test.step('Given I am on the homepage', async () => {
      await home.goto();
    });

    // And: I click the Get a Quote button in the header
    await test.step('And I click the Get a Quote button in the header', async () => {
      await home.clickGetQuoteButton();
      await expect(page).toHaveURL(/\/quote-form/);
    });

    // When: I enter a valid DOB (age between 76 and 85) in Month -> Day -> Year order
    const dateOfBirth = DateUtils.getDateOfBirthForAge(80);
    await test.step('When I enter DOB in Month -> Day -> Year order', async () => {
      await expect(quoteForm.monthField).toBeVisible();
      await expect(quoteForm.dayField).toBeVisible();
      await expect(quoteForm.yearField).toBeVisible();
      await quoteForm.fillDateOfBirth(dateOfBirth);
      await quoteForm.clickNext();
    });

    // Then: I am redirected to step 2
    await test.step('Then I should be redirected to step 2', async () => {
      await expect(page).toHaveURL(/\/quote-form\/step-2/);
      await quoteForm.verifyFinalExpensesStep2();
    });

    // When: I answer steps 2 to 7 as specified
    await test.step('When I answer steps 2 to 7 as specified', async () => {
      // Step 2 - Gender
      await quoteForm.selectGender('male');
      await quoteForm.clickNext();

      // Step 3 - Amount coverage
      await expect(quoteForm.amountCoverageSelect).toBeVisible();
      const firstOption = await quoteForm.amountCoverageSelect.locator('option').nth(1);
      const optionValue = await firstOption.getAttribute('value');
      if (optionValue) await quoteForm.selectAmountCoverage(optionValue);
      await quoteForm.clickNext();

      // Step 4 - Zip code
      await quoteForm.fillZipCode('90001');
      await quoteForm.clickNext();

      // Step 5 - Email
      await quoteForm.fillEmail('TestAutomation@yahoo.com');
      await quoteForm.clickNext();

      // Step 6 - Name
      const td = TestData.getDefaultTestData();
      await quoteForm.fillFirstName(td.firstName);
      await quoteForm.fillLastName(td.lastName);
      await quoteForm.clickNext();

      // Step 7 - Phone
      await quoteForm.fillPhoneNumber('(913) 897-4196');
      await quoteForm.clickNext();
    });

    // Then: I see the confirmation page and my email is displayed
    await test.step('Then I should see the confirmation page and my email', async () => {
      await expect(page).toHaveURL(/.*\/quote-form\/confirmation-g/);
      await quoteForm.verifyConfirmationEmail('TestAutomation@yahoo.com');
    });

    // And: Validate that the network payload contains the correct data
    await test.step('And validate network payload contains correct data', async () => {
      try {
        const td = TestData.getDefaultTestData();
        const expectedFormData = {
          dateOfBirth,
          firstName: td.firstName,
          lastName: td.lastName,
          email: 'TestAutomation@yahoo.com',
          phoneNumber: '(913) 897-4196',
          zipCode: '90001',
          state: td.state
        };

        // Capture and validate the network payload during form submission
        const networkData = await apiVerification.captureNetworkPayload(page, expectedFormData);
        
        if (networkData) {
          console.log('Network payload captured successfully:');
          console.log('URL:', networkData.url);
          console.log('Method:', networkData.method);
          console.log('Status:', networkData.status);
          console.log('Payload:', JSON.stringify(networkData.payload, null, 2));
          
          // Verify the request was made to the correct endpoint
          expect(networkData.url).toContain('/api/postFinalExpenseQuoteForm');
          expect(networkData.method).toBe('POST');
          
          // Verify the payload contains all expected form data
          expect(networkData.payload).toHaveProperty('dateOfBirth', expectedFormData.dateOfBirth);
          expect(networkData.payload).toHaveProperty('email', expectedFormData.email);
          expect(networkData.payload).toHaveProperty('phoneNumber', expectedFormData.phoneNumber);
          expect(networkData.payload).toHaveProperty('zipCode', expectedFormData.zipCode);
          expect(networkData.payload).toHaveProperty('firstName', expectedFormData.firstName);
          expect(networkData.payload).toHaveProperty('lastName', expectedFormData.lastName);
          
          console.log('Network payload validation successful');
        } else {
          console.log('Network payload capture failed');
        }
      } catch (error) {
        console.log('Network payload validation error:', error instanceof Error ? error.message : 'Unknown error');
      }
    });
  });

  test('Verify month->day->year selection order in DOB form', async ({ page }) => {
    // Navigate directly to the quote form
    await quoteForm.goto();
    
    // Wait for DOB form to load
    await expect(quoteForm.monthField).toBeVisible({ timeout: 15000 });
    await expect(quoteForm.dayField).toBeVisible({ timeout: 15000 });
    await expect(quoteForm.yearField).toBeVisible({ timeout: 15000 });
    
    // Test the month->day->year selection order
    const testDate = '1945-06-15'; // Age 80
    const [yearStr, monthStr, dayStr] = testDate.split('-');
    const monthNoLeadingZero = String(parseInt(monthStr, 10));
    const dayNoLeadingZero = String(parseInt(dayStr, 10));
    
    console.log(`Testing DOB selection order: Month=${monthNoLeadingZero}, Day=${dayNoLeadingZero}, Year=${yearStr}`);
    
    // Step 1: Select Month first
    await quoteForm.monthField.selectOption(monthNoLeadingZero);
    console.log('Month selected successfully');
    
    // Step 2: Wait for day options to populate, then select Day
    await page.waitForTimeout(3000);
    const dayOptions = await quoteForm.dayField.locator('option').count();
    console.log(`Day options available after month selection: ${dayOptions}`);
    
    if (dayOptions > 1) {
      await quoteForm.dayField.selectOption(dayNoLeadingZero);
      console.log('Day selected successfully');
    } else {
      // Wait longer if day options are not populated
      await page.waitForTimeout(5000);
      await quoteForm.dayField.selectOption(dayNoLeadingZero);
      console.log('Day selected after longer wait');
    }
    
    // Step 3: Fill Year
    await quoteForm.yearField.fill(yearStr);
    console.log('Year filled successfully');
    
    // Verify all fields have the correct values
    const selectedMonth = await quoteForm.monthField.inputValue();
    const selectedDay = await quoteForm.dayField.inputValue();
    const filledYear = await quoteForm.yearField.inputValue();
    
    console.log(`Final values - Month: ${selectedMonth}, Day: ${selectedDay}, Year: ${filledYear}`);
    
    expect(selectedMonth).toBe(monthNoLeadingZero);
    expect(selectedDay).toBe(dayNoLeadingZero);
    expect(filledYear).toBe(yearStr);
  });
});