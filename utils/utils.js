const os = require('os');
const { test, expect } = require('@playwright/test');
const { fill } = require('pdfkit');
const WaitUtils = require('./waitUtils');
const fs = require('fs');
const SoftAssertions = require('./softAssertions');
const softAssert = new SoftAssertions();

/**
 * Get the current user's username for annotations.
 * @returns {string} the owner's username.
 */

function getOwnerName() {
    return os.userInfo().username;
}

/**
 * Takes a screenshot and attaches it to the Allure report.
 * @param {import('@playwright/test').Page} page - The Playwright page object.
 * @param {string} attachmentName - The name for the screenshot attachment.
 */
async function takeScreenshot(page, attachment) {
    const screenshot = await page.screenshot(); //capture the screenshot
    test.info().attach(attachmentName, {
        body: screenshot, //Attach the screenshot as body
        contentType: 'image/png' //specify the content type
    });
}

async function clickElement(page, locator) {
    try {
        await WaitUtils.waitForClickable(page, locator);
        await page.locator(locator).click();
    } catch (error) {
        throw error;
    }
}

async function fillElement(page, locator, text) {
    try{
        await WaitUtils.waitForVisibility(page, locator);
        await page.locator(locator).fill(text.toString());
    } catch (error) {
        throw error;
    }
}

async function clearElement(page, locator) {
    try {
        //Wait for the element to be visible before clearing it
        await WaitUtils.waitForVisibility(page, locator);
        await page.locator(locator).fill('');
    } catch (error) {
        throw error;
    }
}

async function getText(page, locator) {
    try {
        //Wait for the element to be visible
        await WaitUtils.waitForVisibility(page, locator);
        const element = page.locator(locator);
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());

        let text;
 
        //Handle input, textarea, select, and contenteditable elements differently
        if (tagName === 'input' || tagName === 'textarea') {
            text = await element.inputValue();  //Retreive value for input/textarea fields
        } else if (tagName === 'select') {
            // Get the selected option text for dropdowns
            text = await element.evaluate(el => el.options[el.selectedIndex].textContent.trim());
        } else if (await element.evaluate(el => el.hasAttribute('contenteditable'))) {
            //Handle Elements
            text = await element.evaluate(el => el.innerText.trim());
        } else {
            //Default case for other elements like divs, spans, etc.
            text = await element.textContent();
        }
        return text.trim();
    } catch (error) {
        //Handle error if element is not visible or text cannot be retreived
        throw new Error(`Failed to retreive text from element: ${locator}, error: ${error}`);
    }
}

async function getAllTextContents(page, selector) {
    //Find all elements matching the selector and extract their text contents
    return await page.$$eval(selector, elements => elements.map(element => element.textContent.trim()));
}

async function assertElementIsVisible(page, locator) {
    const isVisible = await page.locator(locator).isVisible();
    await softAssert.assert(
        async () => expect(isVisible).toBe(true),
        `Expected element ${locator} to be visible, but it was not.`
    );
}

async function isElementVisible(page, locator) {
    try {
        await page.waitForSelector(selector, { state: 'visible', timeout: 5000});
        return true;
    } catch (error) {
        return false; //Element is not visible or an error occured
    }
}

async function assertElementIsNotVisible(page, locator) {
    const isVisible = await page.locator(locator).isVisible();
    await softAssert.assert(
        async () => expect(isVisible).toBe(false),
        `Expected element ${locator} to not be visible, but it was`
    );
}

async function assertElementIsDisabled(page, locator) {
    const isDisabled = await page.locator(locator).isDisabled();
    await softAssert.assert(
        async () => expect(isDisabled).toBe(true),
        `Expected element ${locator} to be disabled, but it was`
    );
}

async function assertElementIsNotDisabled(page, locator) {
    const isDisabled = await page.locator(locator).isDisabled();
    await softAssert.assert(
        async () => expect(isDisabled).toBe(false),
        `Expected element ${locator} to not be disabled, but it was`
    );
}

async function assertTextContent(actualMessage, expectedMessage) {
    await softAssert.assert(
        async () => expect(actualMessage).toBe(expectedMessage),
        `Expected message "${expectedMessage}" but received "${actualMessage}".`
    );
}

async function validateToast(page, toastSelector, expectedMessage) {
    //Retreive the toast message content
    await WaitUtils.waitForVisibility(page, toastSelector);
    const toastMessage = await page.locator(toastSelector).textContent();

    //validate the toast message with the expected message
    await softAssert.assert(async () => expect(toastMessage).toBe(expectedMessage));

    //Wait until the toast message is hidden
    await WaitUtils.waitForHidden(page, toastSelector);
}

async function validatePartialToast(page, toastSelector, expectedMessage){
    //Retreive the toast message content
    await WaitUtils.waitForVisibility(page, toastSelector);
    const toastMessage = await page.locator(toastSelector).textContent();

    //validate the toast message with the expected message
    await softAssert.assert(async () => expect(toastMessage).toContain(expectedMessage));

    //wait until the toast message is hidden
    await WaitUtils.waitForHidden(page, toastSelector);

}

async function clickIfVisible(page, locator) {
    const element = page.locator(locator);

    //check if the element is visible
    if (await element.isVisible()) {
        //Click the element if it's present
        await element.click();
    } else {
        //do nothing
    }
}

async function assertCheckboxIsChecked(page, locator){
    const isChecked = await page.locator(locator).isChecked();
    await softAssert.assert(
        async () => expect(isChecked).toBe(true),
        `Expected checkbox ${locator} to be checked, but it was not.`
    );
}

async function isCheckboxChecked(page, locator) {
    return await page.locator(locator).isChecked();
}

async function assertCheckboxIsUnchecked(page, locator) {
    const isChecked = await page.locator(locator).isChecked();
    await softAssert.assert(
        async () => expect(isChecked).toBe(false),
        `Expected checkbox ${locator} to be unchecked, but it was checked.`
    );
}

async function uploadFile(page, locator, filePath) {
    try {
        await WaitUtils.waitForVisibility(page, locator);
        await page.setInputFiles(locator, filePath);
        console.log(`Uploaded file: ${filePath} to element: ${locator}`);
    } catch (error) {
        console.error(`Failed to upload file: ${filePath} to element: ${locator}`, error);
        throw error;
    }
}

async function newUIUploadFile(page, locator, filePath){
    try{
        const input = page.locator(locator);
        await input.waitFor({state: 'attached'});
        await input.setInputFiles(filePath);
        console.log(`Uploaded file: ${filePath} to element: ${locator}`);
        } catch (error) {
        console.error(`Failed to upload file: ${filePath} to element: ${locator}`, error);
        throw error;
        
    }
}

async function selectDropdownValue(page, locator, value, isValue = false){
    try{
        if (isValue){
            //select by value
            await page.locator(locator).selectOption({value: value});
        }else{
            //select by visible text
            await page.locator(locator).selectOption({lable: value});
        }
        }catch (error){
            throw new Error(`Failed to select dropdown value "${value}" from locator "${locator}": ${error}`);
        }
    }

async function getContactsCount(filePath){
    try{
        const data = fs.readFileSync(filePath, 'utf8');
        const lines = data.split('\n').filter(line => line.trim() !== ''); //Filter non-empty lines
        return lines.length - 1; //substract 1 from the total number of lines
    } catch (err) {
        console.error(`Error reading the file: ${err}`);
        return 0;
    }
}

async function scrollIntoView(filePath){
    try{
        await page.waitForSelector(locator, {state: 'visible', timeout: 10000});
        await page.locator(locator).scrollIntoViewIfNeeded(); //scroll the element into view
        console.log(`Scrolled into view: ${locator}`);
    } catch (error){
        throw new Error(`Failed to scroll into view: ${locator}, error: ${error}`);
    }
}    

async function getCurrentDate(offset){
    return moment().add(offset, 'days').format('D'); //Returns day without prefix zero
}

module.exports = {
 getOwnerName, getContactsCount, selectDropdownValue, uploadFile, takeScreenshot, assertCheckboxIsChecked, isCheckboxChecked, assertCheckboxIsUnchecked, clickElement,
 getText, fillElement, validateToast, clearElement, getAllTextContents, assertElementIsVisible, assertElementIsNotVisible, assertElementIsNotDisabled, assertElementIsDisabled, 
 assertTextContent, clickIfVisible, scrollIntoView, newUIUploadFile, validatePartialToast, uploadFile, getCurrentDate,isElementVisible,
}