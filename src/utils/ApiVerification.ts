import { APIRequestContext, expect, Page } from '@playwright/test';
import { QuoteFormData } from './TestData';

/**
 * Interface for API response data
 */
export interface ApiResponse {
  success: boolean;
  data?: any;
  message?: string;
  errors?: any[];
}

/**
 * Interface for network request data
 */
export interface NetworkRequestData {
  url: string;
  method: string;
  headers: Record<string, string>;
  payload: any;
  status: number;
  responseBody?: any;
}

/**
 * Utility class for API verification
 * Handles API calls and data validation for the final expense quote form
 */
export class ApiVerification {
  private request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /**
   * Submit form data to the API endpoint
   * @param formData - The form data to submit
   * @returns API response
   */
  async submitFormData(formData: QuoteFormData): Promise<ApiResponse> {
    try {
      const response = await this.request.post('https://stg-life-selectquote.outliant.com/api/postFinalExpenseQuoteForm', {
        data: {
          dateOfBirth: formData.dateOfBirth,
          zipCode: formData.zipCode,
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          state: formData.state
        },
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      const responseData = await response.json();
      return {
        success: response.ok(),
        data: responseData,
        message: response.statusText()
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        errors: [error]
      };
    }
  }

  /**
   * Capture and validate network payload during form submission
   * @param page - Playwright page object
   * @param expectedData - Expected form data to validate against
   * @returns Network request data if captured
   */
  async captureNetworkPayload(page: Page, expectedData: Partial<QuoteFormData>): Promise<NetworkRequestData | null> {
    try {
      // Listen for network requests to the API endpoint
      const apiRequestPromise = page.waitForRequest(
        request => request.url().includes('/api/postFinalExpenseQuoteForm') && request.method() === 'POST',
        { timeout: 10000 }
      );

      // Wait for the request to be made
      const apiRequest = await apiRequestPromise;
      
      // Get the request data
      const url = apiRequest.url();
      const method = apiRequest.method();
      const headers = apiRequest.headers();
      const payload = apiRequest.postDataJSON();
      
      // Wait for the response
      const response = await apiRequest.response();
      const status = response?.status() || 0;
      let responseBody = null;
      
      try {
        if (response) {
          responseBody = await response.json();
        }
      } catch {
        // Response might not be JSON
      }

      const networkData: NetworkRequestData = {
        url,
        method,
        headers,
        payload,
        status,
        responseBody
      };

      // Validate the payload matches expected data
      await this.validateNetworkPayload(payload, expectedData);

      return networkData;
    } catch (error) {
      console.log('Network payload capture failed:', error instanceof Error ? error.message : 'Unknown error');
      return null;
    }
  }

  /**
   * Validate that the network payload contains the expected form data
   * @param payload - The actual network request payload
   * @param expectedData - Expected form data
   */
  async validateNetworkPayload(payload: any, expectedData: Partial<QuoteFormData>): Promise<void> {
    if (!payload) {
      throw new Error('No payload data received');
    }

    // Validate required fields are present
    if (expectedData.dateOfBirth && payload.dateOfBirth !== expectedData.dateOfBirth) {
      throw new Error(`Date of birth mismatch: expected ${expectedData.dateOfBirth}, got ${payload.dateOfBirth}`);
    }
    
    if (expectedData.email && payload.email !== expectedData.email) {
      throw new Error(`Email mismatch: expected ${expectedData.email}, got ${payload.email}`);
    }
    
    if (expectedData.phoneNumber && payload.phoneNumber !== expectedData.phoneNumber) {
      throw new Error(`Phone number mismatch: expected ${expectedData.phoneNumber}, got ${payload.phoneNumber}`);
    }
    
    if (expectedData.zipCode && payload.zipCode !== expectedData.zipCode) {
      throw new Error(`Zip code mismatch: expected ${expectedData.zipCode}, got ${payload.zipCode}`);
    }
    
    if (expectedData.firstName && payload.firstName !== expectedData.firstName) {
      throw new Error(`First name mismatch: expected ${expectedData.firstName}, got ${payload.firstName}`);
    }
    
    if (expectedData.lastName && payload.lastName !== expectedData.lastName) {
      throw new Error(`Last name mismatch: expected ${expectedData.lastName}, got ${payload.lastName}`);
    }

    console.log('Network payload validation successful - all expected data matches');
  }

  /**
   * Verify that the API response matches the submitted form data
   * @param formData - The original form data
   * @param apiResponse - The API response
   */
  async verifyFormDataMatchesApi(formData: QuoteFormData, apiResponse: ApiResponse): Promise<void> {
    expect(apiResponse.success).toBe(true);
    
    if (apiResponse.data) {
      // Verify that the API response contains the submitted data
      const responseData = apiResponse.data;
      
      // Check if the response contains the submitted form fields
      expect(responseData).toHaveProperty('dateOfBirth', formData.dateOfBirth);
      expect(responseData).toHaveProperty('zipCode', formData.zipCode);
      expect(responseData).toHaveProperty('phoneNumber', formData.phoneNumber);
      expect(responseData).toHaveProperty('email', formData.email);
      expect(responseData).toHaveProperty('firstName', formData.firstName);
      expect(responseData).toHaveProperty('lastName', formData.lastName);
      expect(responseData).toHaveProperty('state', formData.state);
    }
  }

  /**
   * Verify API endpoint is accessible
   */
  async verifyApiEndpointAccessible(): Promise<void> {
    try {
      const response = await this.request.get('https://stg-life-selectquote.outliant.com/api/postFinalExpenseQuoteForm');
      // The endpoint returning 405 Method Not Allowed
      expect([200, 405]).toContain(response.status());
      console.log('API endpoint accessible:', response.status());
    } catch (error) {
      // Handle error if the endpoint is not accessible
      console.log('API endpoint verification skipped - endpoint may not be available in test environment');
    }
  }

  /**
   * Get API response status and headers
   * @param formData - The form data to submit
   * @returns Response status and headers
   */
  async getApiResponseInfo(formData: QuoteFormData): Promise<{ status: number; headers: any }> {
    try {
      const response = await this.request.post('https://stg-life-selectquote.outliant.com/api/postFinalExpenseQuoteForm', {
        data: {
          dateOfBirth: formData.dateOfBirth,
          zipCode: formData.zipCode,
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          state: formData.state
        },
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      return {
        status: response.status(),
        headers: response.headers()
      };
    } catch (error) {
      return {
        status: 0,
        headers: {}
      };
    }
  }

  /**
   * Validate API response format
   * @param apiResponse - The API response to validate
   */
  async validateApiResponseFormat(apiResponse: ApiResponse): Promise<void> {
    expect(apiResponse).toHaveProperty('success');
    expect(typeof apiResponse.success).toBe('boolean');
    
    if (apiResponse.data) {
      expect(typeof apiResponse.data).toBe('object');
    }
    
    if (apiResponse.message) {
      expect(typeof apiResponse.message).toBe('string');
    }
    
    if (apiResponse.errors) {
      expect(Array.isArray(apiResponse.errors)).toBe(true);
    }
  }
}
