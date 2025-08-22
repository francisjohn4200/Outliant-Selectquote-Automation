#!/usr/bin/env node

/**
 * Test Runner Script for SelectQuote Automation
 * 
 * This script runs the Playwright tests and generates a basic report
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(message) {
  log('\n' + '='.repeat(60), 'cyan');
  log(message, 'bright');
  log('='.repeat(60), 'cyan');
}

function logStep(message) {
  log(`\n▶ ${message}`, 'yellow');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'blue');
}

async function runTests() {
  try {
    logHeader('SelectQuote Lead Conversion Automation - Test Runner');
    
    // Check if Playwright is installed
    logStep('Checking Playwright installation...');
    try {
      execSync('npx playwright --version', { stdio: 'pipe' });
      logSuccess('Playwright is installed');
    } catch (error) {
      logError('Playwright is not installed. Installing now...');
      execSync('npx playwright install', { stdio: 'inherit' });
      logSuccess('Playwright installation completed');
    }

    // Install browsers if needed
    logStep('Checking browser installations...');
    try {
      execSync('npx playwright install-deps', { stdio: 'pipe' });
      logSuccess('Browsers are ready');
    } catch (error) {
      logInfo('Browser installation check completed');
    }

    // Run the tests
    logStep('Running Playwright tests...');
    const startTime = Date.now();
    
    execSync('npx playwright test --reporter=html,json,junit', { 
      stdio: 'inherit',
      env: { ...process.env, CI: 'false' }
    });
    
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    logSuccess(`Tests completed in ${duration} seconds`);

    // Generate report
    logStep('Generating test report...');
    generateReport(duration);
    
    logSuccess('Test execution completed successfully!');
    logInfo('View detailed report: npx playwright show-report');
    
  } catch (error) {
    logError(`Test execution failed: ${error.message}`);
    process.exit(1);
  }
}

function generateReport(duration) {
  const reportPath = path.join(__dirname, '..', 'test-report.md');
  const templatePath = path.join(__dirname, '..', 'test-report-template.md');
  
  try {
    if (fs.existsSync(templatePath)) {
      let reportContent = fs.readFileSync(templatePath, 'utf8');
      
      // Replace placeholders with actual values
      const now = new Date();
      reportContent = reportContent.replace(/\[Date\]/g, now.toISOString().split('T')[0]);
      reportContent = reportContent.replace(/\[X\] seconds/g, `${duration} seconds`);
      reportContent = reportContent.replace(/\[X\] minutes/g, `${Math.round(duration / 60)} minutes`);
      
      fs.writeFileSync(reportPath, reportContent);
      logSuccess(`Test report generated: ${reportPath}`);
    } else {
      logInfo('Report template not found, skipping report generation');
    }
  } catch (error) {
    logError(`Failed to generate report: ${error.message}`);
  }
}

function showHelp() {
  logHeader('SelectQuote Automation - Help');
  log('Available commands:', 'bright');
  log('  npm test              - Run all tests');
  log('  npm run test:headed   - Run tests in headed mode');
  log('  npm run test:ui       - Run tests with UI mode');
  log('  npm run test:debug    - Run tests in debug mode');
  log('  npm run test:report   - Show test report');
  log('  npm run test:install  - Install Playwright browsers');
  log('\nFor more information, see README.md', 'cyan');
}

// Main execution
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  showHelp();
} else {
  runTests();
}
