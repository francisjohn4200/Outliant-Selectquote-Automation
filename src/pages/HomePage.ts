import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for SelectQuote Homepage
 */
export class HomePage {
  readonly page: Page;
  readonly getQuoteButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.getQuoteButton = page.locator('#__next > header > div.navigation-bar.container.wp-container.d-flex.align-items-center.justify-content-between > a.btn.btn-left');
  }

  /**
   * Navigate to the homepage
   */
  async goto(): Promise<void> {
    await this.page.goto('https://stg-life-selectquote.outliant.com/');
  }

  /**
   * Click the "Get a Quote" button to navigate to the quote form
   */
  async clickGetQuoteButton(): Promise<void> {
    await this.getQuoteButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.getQuoteButton.click();
  }
}
