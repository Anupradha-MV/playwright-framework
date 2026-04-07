const sendResultsEmail = require('./emailSender');
const path = require('path');

class CustomReporter{
    constructor(){
        this.results = {
            passed: 0,
            failed: 0,
            total: 0,
            retries: 0,
            skipped: 0,
            failures: [], //array to store failed test
            executionTimes: [], //to track test execution times
        };
        this.testStatuses = {};
        this.testRunCounts = {};
        this.loggedTests = new Set();
    }
    static colorGreen(text){
        return `\x1b[32m${text}\x1b[0m`;
    }

    static colorRed(text){
        return `\x1b[31m${text}\x1b[0m`;
    }

    static colorYellow(text){
        return `\x1b[33m${text}\x1b[0m`;
    }

    onTestBegin(test){
        if(!this.loggedTests.hs(test.title)){
            console.log(`Starting test: ${test.title}`);
            this.loggedTests.add(test.title);
        }
        test.suiteStartTime = Date.now();

        if(!this.testStatuses[test.title]){
            this.testStatuses[test.title] = {
                status: 'pending',
                retries: 0,
            };
            this.testRunCounts[test.title] = 0;
        }
            this.testRunCounts[test.title]++;
    }

    onTestEnd(test, results){
        const duration = Date.now() - test.startTime;
        let statusSymbol = '';
        if(results.retry){
            this.results.retries++;
            this.testStatuses[test.title].retries++;
        }

        if(results.status === 'passed'){
            //if passed after retries,ensure it is counted only as passed
            if(this.testStatuses[test.title].status !== 'passed'){
                this.results.passed++;
                this.testStatuses[test.title].status ='passed';
                statusSymbol = CustomReporter.colorGreen('✓');
            }
        }else if (results.status =='failed' && !results.retry){
                if(this.testStatuses[test.title].status !== 'passed'){
                    this.results.failed++;
                    statusSymbol = CustomReporter.colorRed('X');
                    this.results.failures.push({
                        title: test.title,
                        file: path.basename(test.location.file),
                    });

                }

            }else if(results.status === 'skipped'){
                this.results.skipped++;
                statusSymbol = CustomReporter.colorYellow('')
                }
                console.log(`Test Finished: ${statusSymbol} ${test.title},Status: ${results.status}, Duration: ${duration}ms`)
                this.results.executionTimes.push({
                    title: test.title,
                    duration: duration
                });
                this.results.total = Object.keys(this.testStatuses).length;
        }
        async onEnd(){
            const suiteEndTime = Date.now();
            this.results.suiteDuration = suiteEndTime - this.suiteStartTime;

            if(this.results.total > 0){
                console.log('Sending email with test results...');
                console.log(`Total tests: ${this.results.total}`);
                console.log(`Passed tests: ${this.results.passed}`);
                console.log(`Failed tests: ${this.results.failed}`);
                console.log(`Skipped tests: ${this.results.skipped}`);
                console.log(`retries: ${this.results.retries}`);
                    try{
                        console.log('Email sent successfully');
                    }catch(err){
                        console.error('Failed to send email:', err);

                    }
            }else{
                console.log('No tests were executed email will not be sent');
            }
        }
    }

    module.exports = CustomReporter;