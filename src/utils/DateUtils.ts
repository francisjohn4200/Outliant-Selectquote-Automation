/**
 * Utility class for date-related operations
 * Handles date calculations for age requirements
 */
export class DateUtils {
  /**
   * Calculate a date of birth that corresponds to a specific age
   * @param targetAge - The target age in years
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns Date of birth in YYYY-MM-DD format
   */
  static getDateOfBirthForAge(targetAge: number, referenceDate: Date = new Date('2025-08-08')): string {
    const year = referenceDate.getFullYear() - targetAge;
    const month = referenceDate.getMonth() + 1; // getMonth() returns 0-11
    const day = referenceDate.getDate();
    
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  }

  /**
   * Get a random date of birth for ages between 76 and 85 inclusive
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns Date of birth in YYYY-MM-DD format
   */
  static getRandomDateOfBirthForEligibleAge(referenceDate: Date = new Date('2025-08-08')): string {
    const minAge = 76;
    const maxAge = 85;
    const randomAge = Math.floor(Math.random() * (maxAge - minAge + 1)) + minAge;
    
    return this.getDateOfBirthForAge(randomAge, referenceDate);
  }

  /**
   * Get the minimum date of birth for eligible age (76 years old)
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns Date of birth in YYYY-MM-DD format
   */
  static getMinDateOfBirth(referenceDate: Date = new Date('2025-08-08')): string {
    return this.getDateOfBirthForAge(76, referenceDate);
  }

  /**
   * Get the maximum date of birth for eligible age (85 years old)
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns Date of birth in YYYY-MM-DD format
   */
  static getMaxDateOfBirth(referenceDate: Date = new Date('2025-08-08')): string {
    // Maximum eligible age (inclusive) is achieved by subtracting 85 years, same month/day
    return this.getDateOfBirthForAge(85, referenceDate);
  }

  /**
   * Calculate age from date of birth
   * @param dateOfBirth - Date of birth in YYYY-MM-DD format
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns Age in years
   */
  static calculateAge(dateOfBirth: string, referenceDate: Date = new Date('2025-08-08')): number {
    const birthDate = new Date(dateOfBirth);
    let age = referenceDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = referenceDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Validate if a date of birth corresponds to an eligible age (76-85)
   * @param dateOfBirth - Date of birth in YYYY-MM-DD format
   * @param referenceDate - The reference date (defaults to Aug 8, 2025)
   * @returns True if age is between 76 and 85 inclusive
   */
  static isEligibleAge(dateOfBirth: string, referenceDate: Date = new Date('2025-08-08')): boolean {
    const age = this.calculateAge(dateOfBirth, referenceDate);
    return age >= 76 && age <= 85;
  }

  /**
   * Format a date string into a desired format.
   * Supports 'YYYY-MM-DD' and 'MM/DD/YYYY'.
   */
  static formatDate(dateInput: string | Date, format: 'YYYY-MM-DD' | 'MM/DD/YYYY'): string {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    if (format === 'YYYY-MM-DD') {
      return `${year}-${month}-${day}`;
    }
    return `${month}/${day}/${year}`;
  }
}
