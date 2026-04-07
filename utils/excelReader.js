const xlsx = require('xlsx');
const fs = require('fs');

function readExcel(filePath, sheetName){
    const workbook = xlsx.readFile(filePath);
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1});

    return data;
}
function getData(filePath, sheetName){
    const data = readExcel(filePath, sheetName);
    const headers = data[0];

    if(data.length > 1){
        const rowData = [];
        for(let j=0; j < headers.length; j++){
            rowData[headers[j]] = data[1][j];
        }
        return rowData;
    }else{
        throw new Error('No data rows found in the excel file.');
    }
}

module.exports = {getData};