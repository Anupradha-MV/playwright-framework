const fs = require('fs');
const path = require('path');
const globals = require('../testData/globals');

class WaitUtils {
    /**
     * Waits for an element to be visible on the page.
     * @param {Page} page - The Playwright Page object.
     * @param {string} selector - The CSS selector of the element to wait for.
     * @param {number} timeout - The maximum time to wait in milliseconds. Default is 30 seconds.
     */

static async waitForVisibility(page, selectors, timeout = 30000) {
    await page.waitForSelector(selectors, { state: 'visible', timeout });
}

static async isElementVisible(page, selector, timeout = 6000) {
    return await page.waitforSelector(selector, { state: 'visible', timeout })
    .then(() => true)
    .catch(() => false);
}

/**
 * waits for an element to be present in the DOM.
 * @param {Page} page - The Playwright Page object.
 * @param {string} selector - The CSS selector of the element to wait for.
 * @param {number} timeout - The maximum time to wait in milliseconds. Default is 30 seconds.
 */
static async waitForPresence(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { timeout });
}

static async waitForHidden(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'hidden', timeout });
}

static async waitForEnabled(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'enabled', timeout });
}

static async waitForDisabled(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'disabled', timeout });
}

static async waitForAttached(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'attached', timeout });
}

static async waitForDetached(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'detached', timeout });
}

static async waitForClickable(page, selector, timeout = 30000){
    await page.waitForSelector(selector, { state: 'attached', timeout });
    await page.waitForSelector(selector, { state: 'visible', timeout });
}

}

module.exports = WaitUtils;