import { test, expect } from '@playwright/test';
import { DateUtils } from '../src/utils/DateUtils';

test.describe('DateUtils Tests', () => {
  test('should calculate correct dates for age requirements', async () => {
    const referenceDate = new Date('2025-08-08');
    
    // Test minimum age (76 years old)
    const minDob = DateUtils.getMinDateOfBirth(referenceDate);
    expect(minDob).toBe('1949-08-08');
    expect(DateUtils.calculateAge(minDob, referenceDate)).toBe(76);
    
    // Test maximum age (85 years old)
    const maxDob = DateUtils.getMaxDateOfBirth(referenceDate);
    expect(maxDob).toBe('1940-08-08');
    expect(DateUtils.calculateAge(maxDob, referenceDate)).toBe(85);
    
    // Test random age
    const randomDob = DateUtils.getRandomDateOfBirthForEligibleAge(referenceDate);
    const randomAge = DateUtils.calculateAge(randomDob, referenceDate);
    expect(randomAge).toBeGreaterThanOrEqual(76);
    expect(randomAge).toBeLessThanOrEqual(85);
  });
});
