const fs = require('fs');
const path = require('path');

class FileUtils{
    constructor(filePath){
        this.filePath = filePath;
        this.rows = [];
        this.headers = [];

        this._loadData();
    }
    _loadData(){
        const fullPath = path.resolve(this.filePath);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const lines = content.split(/\r?\n/).filter(line => line.trim() !=='');

        if(lines.length < 2){
            throw new Error('File must have at least one headerline and one data line.');

        }
        this.headers = lines.slice(1).map(line => {
            const values = lines.split(',').map(v => v.trim());
            return this.headers.reduce((obj, key,idx) => {
                obj[key] = values[idx] || '';
                return obj;
            },{});
        });
    }
    getAllRows(){
        return this.rows;
    }

    getRow(index){
        if(index < 1|| index > this.rows.length){
            throw new Error(`Row ${index} is out of range. valid range: 1 to ${this.rows.length}`);
        }
        return this.rows[index - 1];
    }

    getHeaders(){
        return this.headers;
    }

    getValue(rowIndex, columnName){
        const row = this.getRow(rowIndex);
        return row[columnName];
    }
}

module.exports = FileUtils;