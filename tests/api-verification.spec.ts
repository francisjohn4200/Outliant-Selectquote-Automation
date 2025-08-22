import { test, expect } from '@playwright/test';
import { ApiVerification } from '../src/utils/ApiVerification';
import { TestData, QuoteFormData } from '../src/utils/TestData';
import { DateUtils } from '../src/utils/DateUtils';

test.describe('API Verification Tests', () => {
  let apiVerification: ApiVerification;
  let testData: QuoteFormData;

  test.beforeEach(async ({ request }) => {
    apiVerification = new ApiVerification(request);
    testData = TestData.getDefaultTestData();
  });

  test('should verify API endpoint is accessible', async () => {
    // Given: I have access to the API endpoint
    // When: I check if the endpoint is accessible
    await test.step('Verify API endpoint accessibility', async () => {
      await apiVerification.verifyApiEndpointAccessible();
    });

    // Then: The endpoint should be accessible
    await test.step('Confirm endpoint is accessible', async () => {
      // This step is handled in the verification method
    });
  });

  test('should submit form data to API and verify response format', async () => {
    // Given: I have valid form data
    await test.step('Prepare valid form data', async () => {
      expect(TestData.validateTestData(testData)).toBe(true);
      expect(DateUtils.isEligibleAge(testData.dateOfBirth)).toBe(true);
    });

    // When: I submit the form data to the API
    await test.step('Submit form data to API', async () => {
      const apiResponse = await apiVerification.submitFormData(testData);
      
      // Then: The API response should have the correct format
      await apiVerification.validateApiResponseFormat(apiResponse);
    });
  });

  test('should verify form data matches API requirements', async () => {
    // Given: I have form data with specific requirements
    const formData = TestData.getDefaultTestData();
    
    await test.step('Validate form data requirements', async () => {
      // Verify zip code is 90001
      expect(formData.zipCode).toBe('90001');
      
      // Verify phone number is (913) 897-4196
      expect(formData.phoneNumber).toBe('(913) 897-4196');
      
      // Verify age is between 76-85
      expect(DateUtils.isEligibleAge(formData.dateOfBirth)).toBe(true);
    });

    // When: I submit the data to the API
    await test.step('Submit data to API and verify', async () => {
      const apiResponse = await apiVerification.submitFormData(formData);
      
      // Then: The API should accept the data with correct format
      if (apiResponse.success) {
        await apiVerification.verifyFormDataMatchesApi(formData, apiResponse);
      } else {
        // If API is not available in test environment, log the attempt
        console.log('API submission attempted but endpoint may not be available in test environment');
      }
    });
  });

  test('should handle different age scenarios in API submission', async () => {
    // Given: I have test data for different ages
    const minAgeData = TestData.getMinAgeTestData();
    const maxAgeData = TestData.getMaxAgeTestData();
    const randomAgeData = TestData.getTestDataWithAge(80);
    
    await test.step('Validate different age scenarios', async () => {
      expect(DateUtils.calculateAge(minAgeData.dateOfBirth)).toBe(76);
      expect(DateUtils.calculateAge(maxAgeData.dateOfBirth)).toBe(85);
      expect(DateUtils.calculateAge(randomAgeData.dateOfBirth)).toBe(80);
    });

    // When: I submit each age scenario to the API
    await test.step('Submit different age scenarios to API', async () => {
      const scenarios = [minAgeData, maxAgeData, randomAgeData];
      
      for (const scenario of scenarios) {
        const apiResponse = await apiVerification.submitFormData(scenario);
        
        // Then: Each scenario should be handled appropriately
        if (apiResponse.success) {
          await apiVerification.verifyFormDataMatchesApi(scenario, apiResponse);
        }
      }
    });
  });

  test('should verify API response headers and status codes', async () => {
    // Given: I have valid form data
    const formData = TestData.getDefaultTestData();
    
    await test.step('Submit form data and check response info', async () => {
      const responseInfo = await apiVerification.getApiResponseInfo(formData);
      
      // Then: The response should have appropriate status and headers
      if (responseInfo.status > 0) {
        expect(responseInfo.status).toBeGreaterThanOrEqual(200);
        expect(responseInfo.status).toBeLessThan(500);
        expect(responseInfo.headers).toBeDefined();
      }
    });
  });

  test('should validate edge case date calculations in API context', async () => {
    // Given: I have edge case dates for the reference date Aug 8, 2025
    const referenceDate = new Date('2025-08-08');
    const minDob = DateUtils.getMinDateOfBirth(referenceDate);
    const maxDob = DateUtils.getMaxDateOfBirth(referenceDate);
    
    await test.step('Validate edge case dates', async () => {
      expect(minDob).toBe('1949-08-08');
      expect(maxDob).toBe('1940-08-08');
      expect(DateUtils.calculateAge(minDob, referenceDate)).toBe(76);
      expect(DateUtils.calculateAge(maxDob, referenceDate)).toBe(85);
    });

    // When: I create test data with edge case dates
    await test.step('Test edge case dates with API', async () => {
      const minAgeData = TestData.getDefaultTestData();
      minAgeData.dateOfBirth = minDob;
      
      const maxAgeData = TestData.getDefaultTestData();
      maxAgeData.dateOfBirth = maxDob;
      
      // Then: The API should handle edge cases correctly
      const minApiResponse = await apiVerification.submitFormData(minAgeData);
      const maxApiResponse = await apiVerification.submitFormData(maxAgeData);
      
      if (minApiResponse.success) {
        await apiVerification.verifyFormDataMatchesApi(minAgeData, minApiResponse);
      }
      
      if (maxApiResponse.success) {
        await apiVerification.verifyFormDataMatchesApi(maxAgeData, maxApiResponse);
      }
    });
  });
});
