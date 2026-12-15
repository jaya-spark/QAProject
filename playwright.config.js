// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 50 * 1000, 
  expect: {
    timeout: 5000
  },
  
  use: {
    baseURL:'https://eventhub.rahulshettyacademy.com',
    headless : false,
    trace: 'on-first-retry',

  },

  /* Configure projects for major browsers */
  projects: [
    {name: 'chromium',use: { browserName:'chromium' }},
    //  { name: 'firefox',use: { browserName:'firefox' }},
    ],
  //   }
    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },


  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

