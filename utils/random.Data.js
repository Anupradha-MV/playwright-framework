// utils/randomDataGenerator.js
/**
 * Random Data Generator Module
 * 
 * Provides functions to generate random strings, campaign names, and consistent field names.
 * 
 * Functions:
 * -`generateRandomString(length)`: Generates a random strig of specified length.
 * -`generateString(length)`: Generate a random string of specified length.
 * -`generateFieldName(testName, baseName)`: Generates a consistent field name using the first 3 characters of the test name,
 *    a base name, and a random suffix.
 * -`generateFieldName.reset()`: Resets the random suffix for generating a new one in the next test.
 */

let randomSuffix = null; // Use a module-scoped variable to store the suffix
const globals = require('../testData/globals'); //Import the globals module
const path = require("path");
const fs = require("fs");

function generateFieldName(testName, baseName){
    //If randomSuffix is null, generate and store a new one
    if(!randomSuffix) {
        randomSuffix = generateRandomString(3);
    }
    const prefix = testName.substring(0, 3);
    const generatedName = `${baseName}_${prefix}_x${randomSuffix}`;    
    globals.testData.suffixData = `_x${randomSuffix}`;
    return generatedName;
}

// Reset function for generateFieldName
function resetRandomSuffix() {
    randomSuffix = null;
}

function generateRandomString(length) {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

//New function to generate a random field name starting with "xx" followed by letters of specified length
function generateRandomFieldName(length) {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

    //Generate random letters based on the specified length
    let randomLetters = '';
    for (let i = 0; i < length; i++) {
        randomLetters += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    return `${randomLetters}`;
}

function getRandomFileName(originalFilePath) {
    const dir = path.dirname(originalFilePath);                   //eg. testData/contacts
    const baseName = path.basename(originalFilePath, ".txt");     //eg. Detail
    const randomPrefix = Math.random().toString(36).substring(2,8); //eg. abc123
    const newFileName = `$(randomPrefix)_$(baseName).txt`;
    const newFilePath = path.join(dir. newFileName);


    //copy original file into new random file
    fs.copyFileSync(originalFilePath, newFilePath);

    return newFilePath;
}

module.exports = { generateRandomString, generateFieldName, generateRandomFieldName, getRandomFileName, resetRandomSuffix}