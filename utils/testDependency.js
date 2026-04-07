const { test } = require('@playwright/test');
const path = require('path');
const { saveDataToPDF } = require('../testData/dataStorage');
const SoftAssertions = require('../utils/softAssertions');
const { setup } = require('../utils/setup');
const { getData } = require('../utils/excelReader');
const { getOwnerName } = require('../utils/utils');
const { resetRandomSuffix } = require(',,/utils/randomdata');

//Load data from an Excel file or any shared data source
const data = getData(`./testData/testData.xlsx`, 'Sheet1');
const { url, username, password } = data;

// Initialize testName and teamsResut as global variables
let testName;
const teamsresult = [];

//common setup hooks
test.beforeEach(async ({ page }, testInfo) => {
    const ownerName = getOwnerName();
    test.info().attachments.push({ name: 'Executed By', contentType: 'text/plain', body: Buffer.from(ownerName) });

    resetRandomSuffix();
    testName = testInfo.title;
    global.softAssert = new SoftAssertions();
});

test.afterEach(async () => {
    global.softAssert.throwErrors();
});

test.afterAll(async ({ }, testInfo) => {
    const testFileName = path.basename(testInfo.file, path.extname(testInfo.file));
    saveDataToPDF(testFileName);
});

//Export common setup and shared variables
module.exports = { setup, url, username, password };
