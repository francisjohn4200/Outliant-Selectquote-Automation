# SelectQuote Lead Conversion Automation

This project contains automated test cases for the SelectQuote lead conversion process using TypeScript and Playwright with a BDD (Behavior Driven Development) approach.

## Project Overview

The automation suite covers the complete lead conversion flow from the SelectQuote homepage to the final confirmation page, including:

- **Homepage Navigation**: Automated navigation from homepage to quote form
- **Age Validation**: Testing with eligible ages (76-85 years old)
- **Form Completion**: Multi-step form automation (steps 1-7)
- **Data Verification**: Validation of form data against API requirements
- **Confirmation Testing**: Verification of confirmation page and email display

## Architecture

The project follows the **Page Object Model (POM)** design pattern and **BDD** approach:

```
src/
├── pages/           # Page Object Models
│   ├── HomePage.ts
│   └── QuoteFormPage.ts
├── utils/           # Utility Classes
│   ├── DateUtils.ts
│   ├── TestData.ts
│   └── ApiVerification.ts
tests/
├── selectquote-lead-conversion.spec.ts  # Main test suite
└── api-verification.spec.ts             # API verification tests
```

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd selectquote-automation
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install
   ```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test Suite
```bash
# Run main lead conversion tests
npx playwright test selectquote-lead-conversion.spec.ts

# Run API verification tests
npx playwright test api-verification.spec.ts
```

### Run Tests in Different Browsers
```bash
# Run in Chrome
npx playwright test --project=chromium

# Run in Firefox
npx playwright test --project=firefox

# Run in Safari
npx playwright test --project=webkit
```

### Run Tests with UI Mode
```bash
npx playwright test --ui
```

### Run Tests in Headed Mode
```bash
npx playwright test --headed
```

## Test Scenarios

### 1. Complete Lead Conversion Flow
- **Scenario**: End-to-end lead conversion from homepage to confirmation
- **Steps**: 
  - Navigate to homepage
  - Click "Get a Free Quote" button
  - Enter eligible age (76-85)
  - Complete all form steps (1-7)
  - Verify confirmation page
  - Verify email display

### 2. Age Boundary Testing
- **Minimum Age (76)**: Tests with date of birth for 76-year-old
- **Maximum Age (85)**: Tests with date of birth for 85-year-old
- **Edge Cases**: Tests with specific date calculations

### 3. Data Validation
- **Form Data**: Validates zip code (90001) and phone number ((913) 897-4196)
- **API Verification**: Ensures form data matches `https://stg-life-selectquote.outliant.com/api/postFinalExpenseQuoteForm` requirements
- **Network Payload Validation**: Captures and validates browser network requests during form submission
- **Format Validation**: Verifies data formats (email, phone, zip code)

### 4. API Integration Testing
- **Endpoint Accessibility**: Verifies API endpoint availability
- **Data Submission**: Tests form data submission to API
- **Response Validation**: Validates API response format and content

## Configuration

### Playwright Configuration (`playwright.config.ts`)
- **Base URL**: `https://stg-life-selectquote.outliant.com`
- **Browsers**: Chrome, Firefox, Safari
- **Timeout**: 30 seconds
- **Retries**: 2 (in CI), 0 (local)
- **Reports**: HTML, JSON, JUnit

### Test Data Configuration
- **Default Zip Code**: 90001
- **Default Phone**: (913) 897-4196
- **Age Range**: 76-85 years old
- **Reference Date**: August 8, 2025

## Test Reports

After running tests, reports are generated in the `test-results/` directory:

- **HTML Report**: `test-results/html/index.html`
- **JSON Report**: `test-results/results.json`
- **JUnit Report**: `test-results/results.xml`

### View HTML Report
```bash
npx playwright show-report
```

## Development

### Project Structure
```
selectquote-automation/
├── src/
│   ├── pages/           # Page Object Models
│   │   ├── HomePage.ts
│   │   └── QuoteFormPage.ts
│   └── utils/           # Utility Classes
│       ├── DateUtils.ts
│       ├── TestData.ts
│       └── ApiVerification.ts
├── tests/               # Test Files
│   ├── selectquote-lead-conversion.spec.ts
│   └── api-verification.spec.ts
├── playwright.config.ts # Playwright Configuration
├── tsconfig.json        # TypeScript Configuration
├── package.json         # Dependencies
└── README.md           # This file
```

### Screenshots and Videos
- **Screenshots**: Automatically captured on test failure
- **Videos**: Recorded for failed tests
- **Traces**: Generated for debugging

##  Troubleshooting



### Environment Variables
```bash
# Set base URL for different environments
export BASE_URL=https://stg-life-selectquote.outliant.com

# Set test data
export TEST_ZIP_CODE=90001
export TEST_PHONE_NUMBER="(913) 897-4196"
```

## Additional Test Cases

The project includes one additional test case beyond the requirements:

### Edge Case Date Calculations
- Tests specific date calculations for the reference date (Aug 8, 2025)
- Validates minimum and maximum age boundaries
- Ensures date arithmetic accuracy




