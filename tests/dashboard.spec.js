const { test } = require('@playwright/test');
const path = require('path');
const BrowserLogger = require("../utils/browserLogger");
const { saveDataToPDF } = require('../testData/dataStorage');
const SoftAssertions = require('../utils/softAssertions');
const softAssert = new SoftAssertions();
const { setup } = require('../utils/setup');
const { getData } = require('../utils/excelReader');
const { getOwnerName } = require('../utils/utils');
const { resetRandomSuffix } = require('../utils/random.Data');
const data = getData('./testData/testData.xlsx', 'Sheet1');

const globals = require('../testData/globals');

//Result counters
let testName; // to get test name
let browserLogger; 
const { url: url, username: username, password: password } = data;

test('001_create job', async ({ page }) => {
    const {loginPage} = await setup(page);
    await loginPage.userLogin(url, username, password);
});

test.beforeEach(async ({ page }, testInfo) => {

    //Initialize the logger for the current test
    browserLogger = new BrowserLogger();
    browserLogger.initialize(page, testInfo.title);

    //attached the owner name to the report
    let ownerName = getOwnerName();
    test.info().attachments.push({ name: 'Executed by', contentType: 'text/plain', body: Buffer.from(ownerName), })

    //Reset the random suffix before each test
    resetRandomSuffix();

    //Set testName globally for each test
    global.SoftAssert = new SoftAssertions();

});

test.afterEach(async ({ }, testInfo) => {
    //Save the logs for the current test
    browserLogger.saveLogs();

    //Throw any errors collected during the test
    softAssert.throwErrors();
});

test.beforeAll(() => {
    //Initialize test results
});

test.afterAll(async ({ }, testInfo) => {
    //store the data in pdf
    const testFileName = path.basename(testInfo.file, path.extname(testInfo.file));
    saveDataToPDF(testFileName);
})
