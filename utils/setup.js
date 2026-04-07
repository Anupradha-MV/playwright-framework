//setup.js
// -----------------------------------------------------------------------
//Purpose: Utility function to inialize and return page objects for tests
//------------------------------------------------------------------------
//This module provides a setup function that creates instances of various
//page objects. 
//------------------------------------------------------------------------

const LoginPage = require('../pages/loginPage.js');

async function setup(page){
    console.log('Setting up page objects...');
    const loginPage = new LoginPage(page);

    return {
        loginPage,
    };
}

module.exports = { setup };