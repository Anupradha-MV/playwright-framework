const fs = require("fs");
const path = require("path");

class BrowserLogger{
    constructor(){
        this.logs = [];
    }
    initialize(page, testName){
        this.logs = [];

        const logsDir = path.join(__dirname, "../testOutput/logs");
        if(!fs.existsSync(logsDir)){
            fs.mkdirSync(logsDir,{ recursiver: true});
        }
        this.logFilePath = path.join(logsDir, `${testName.replace(/\W+/g, "_")}.txt`);
        page.on("console", (msg) =>{
            const logEntry = `${new Date().toISOString()} [${msg.type()}]: ${msg.text()}`;
            this.logs.push(logEntry);
        });
    }
    saveLogs(){
        if(this.logs.length > 0){
            fs.writeFileSync(this.logFilePath, this.logs.join("\n"), { flag: "a"});
        }
    }
}

module.exports = BrowserLogger;