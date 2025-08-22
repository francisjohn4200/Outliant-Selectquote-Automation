import { DateUtils } from './DateUtils';

/**
 * Test data interface for quote form
 */
export interface QuoteFormData {
  dateOfBirth: string;
  zipCode: string;
  phoneNumber: string;
  email: string;
  firstName: string;
  lastName: string;
  state: string;
}

/**
 * Utility class for managing test data
 * Provides consistent test data for the quote form automation
 */
export class TestData {
  /**
   * Get default test data for the quote form
   * @returns QuoteFormData object with all required fields
   */
  static getDefaultTestData(): QuoteFormData {
    return {
      dateOfBirth: DateUtils.getRandomDateOfBirthForEligibleAge(),
      zipCode: '90001',
      phoneNumber: '(913) 897-4196',
      email: `test.user.${Date.now()}@example.com`,
      firstName: 'John',
      lastName: 'Doe',
      state: 'CA'
    };
  }

  /**
   * Get test data with specific age
   * @param age - Target age (must be between 76-85)
   * @returns QuoteFormData object with specified age
   */
  static getTestDataWithAge(age: number): QuoteFormData {
    if (age < 76 || age > 85) {
      throw new Error('Age must be between 76 and 85 inclusive');
    }

    const data = this.getDefaultTestData();
    data.dateOfBirth = DateUtils.getDateOfBirthForAge(age);
    return data;
  }

  /**
   * Get test data for minimum eligible age (76)
   * @returns QuoteFormData object with 76-year-old date of birth
   */
  static getMinAgeTestData(): QuoteFormData {
    return this.getTestDataWithAge(76);
  }

  /**
   * Get test data for maximum eligible age (85)
   * @returns QuoteFormData object with 85-year-old date of birth
   */
  static getMaxAgeTestData(): QuoteFormData {
    return this.getTestDataWithAge(85);
  }

  /**
   * Get test data with custom email
   * @param email - Custom email address
   * @returns QuoteFormData object with custom email
   */
  static getTestDataWithEmail(email: string): QuoteFormData {
    const data = this.getDefaultTestData();
    data.email = email;
    return data;
  }

  /**
   * Get test data with custom zip code
   * @param zipCode - Custom zip code
   * @returns QuoteFormData object with custom zip code
   */
  static getTestDataWithZipCode(zipCode: string): QuoteFormData {
    const data = this.getDefaultTestData();
    data.zipCode = zipCode;
    return data;
  }

  /**
   * Get test data with custom phone number
   * @param phoneNumber - Custom phone number
   * @returns QuoteFormData object with custom phone number
   */
  static getTestDataWithPhoneNumber(phoneNumber: string): QuoteFormData {
    const data = this.getDefaultTestData();
    data.phoneNumber = phoneNumber;
    return data;
  }

  /**
   * Validate test data
   * @param data - QuoteFormData to validate
   * @returns True if data is valid
   */
  static validateTestData(data: QuoteFormData): boolean {
    // Validate age
    if (!DateUtils.isEligibleAge(data.dateOfBirth)) {
      return false;
    }

    // Validate zip code (basic format)
    if (!/^\d{5}$/.test(data.zipCode)) {
      return false;
    }

    // Validate phone number (basic format)
    if (!/^\(\d{3}\) \d{3}-\d{4}$/.test(data.phoneNumber)) {
      return false;
    }

    // Validate email (basic format)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return false;
    }

    // Validate required fields are not empty
    const requiredFields = ['firstName', 'lastName', 'state'];
    for (const field of requiredFields) {
      if (!data[field as keyof QuoteFormData] || data[field as keyof QuoteFormData].toString().trim() === '') {
        return false;
      }
    }

    return true;
  }
}
