const dataStorage = require('../testData/dataStorage');
const WaitUtils = require('../utils/waitUtils');
const globals = require("../testData/globals");
const { clickElement, fillElement } = require('../utils/utils');

class LoginPage{
    constructor(page){
        this.page = page;
        this.username = "//input[@id='username']";
        this.password = "//input[@id='password']";
        this.logIn = "//button[text()='Log In']";
    }

async userLogin(url, name, password){

    await this.page.goto(url);
    await WaitUtils.waitForClickable(this.page, this.username);
    await fillElement(this.page, this.username, name);
    await WaitUtils.waitForClickable(this.page, this.password);
    await fillElement(this.page, this.password, password);
    await WaitUtils.waitForClickable(this.page, this.logIn);
    await clickElement(this.page, this.logIn);
}    
}

module.exports = LoginPage;