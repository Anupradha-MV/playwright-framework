//datastorage.js
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const dataStorage = new Map();

function setData(key, data) {
    if (!dataStorage.has(key)) {
        dataStorage.set(key, data);
    } else {
        const existingData = dataStorage.get(key);
        dataStorage.set(key, { ...existingData, ...data});
    }
}

function setMultipleData(key, value) {
    let existingArray = dataStorage.get(key);
    if(!Array.isArray(existingArray)) {
        existingArray = [];     // Initialize as an empty array if it doesn't exist or is not an array
    }
    existingArray.push(value);   //Append the new value
    dataStorage,set(key, existingArray);  //Save back to dataStorage
}

function getMultipleData(key) {
    let data = dataStorage.get(key);
    if (!Array.isArray(data)) {
        data = data ? Object.values(data) : [];  // convert to array or initialize as an empty array
    }
    return data;
}

function getData(key) {
    return dataStorage.get(key);
}

function deleteData(key) {
    if (dataStorage.has(key)){
        dataStorage.delete(key);
        console.log(`Deleted data for key: ${key}`);
    } else {
        console.log(`No data found for key: ${key}`);
    }
}

/**
 *  Saves the stored test data to a PDF file in the 'testData' folder with the test file name and current date and time.
 * @param {string} testFileName - The name of the test file, without any directory paths.
 */
function saveDataToPDF(testFileName) {
    //Ensure only the base file name is used to avoid directory issues
    const cleanFileName = path.basename(testFileName);

    //Generate the current date and time for the filename
    const currentDateTime = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${cleanFileName}_${currentDateTime}.pdf`;

    //add the correct path to save the PDF explicitly in the 'testData' folder in the root directory
    const directoryPath = path.resolve(process.cwd(), 'testOutput/executionData'); //Ensure this always points to the testData folder
    const filePath = path.join(directoryPath, fileName);

    //Ensure the testData folder exists; create it if not
    if(!fs.existsSync(directoryPath)) {
        fs.mkdirSync(directoryPath, {recursive: true});
    }

    const doc = new PDFDocument();
    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);

    //Add content to the PDF
    doc.fontSize(16).text('Test Data Report', {align: 'center'});
    doc.moveDown();

    dataStorage.forEach((value, key) => {
        doc.fontSize(12).text(`Test: ${key}`, {underline: true});
        doc.fontSize(10).text(`Data: ${JSON.stringify(value, null, 2)}`);
        doc.moveDown();
    })

    doc.end();
    writeStream.on('finish', () => {
        console.log(`Data saved to ${filePath}`);
    });
}
module.exports = { setData, setMultipleData, getMultipleData, getData, deleteData, saveDataToPDF };