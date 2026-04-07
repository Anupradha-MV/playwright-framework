/**
 * Email Sender Module
 * 
 * Provides functionality to send test results via email using `nodemailer`.
 * 
 * Dependencies:
 * - `dotenv` for environment variables
 * - `nodemailer` for sending emails
 * 
 * Functions:
 * - `sendResultsEmail(results)`: Sends an email with test results, including a summary table, execution times, and failed test cases. Attached the Allure report if provided.
 */

require('dotenv').config();
const nodemailer = require('nodemailer');
const path = require('path');

const transporter =  nodemailer.createTransport({
    service: 'GMAIL',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

const sendResultsEmail = async (results) => {
    const { passed, failed, total, retries, failures, executionTimes=[], reportFilePath } = results;

    //style for the email
    const emailStyles = `
    <style>
    body {
    font-family: Arial, sans-serif;
    color: #333;
    margin: 20px;
    }
    h1 {
    colour: #4CAF50;
    }
    table {
    width: 100%;
    border-collapse: collapse;
    margin = 20px 0;
    }
    table, th, td {
    border: 1px solid #dddddd;
    }
    th, td {
    padding: 12px;
    text-align: left;
    }
    th {
    background-color: #f2f2f2;
    }
    .passed {
    color: #4CAF50; /* Green */
    }
    .failed {
    color: #F44336; /* red */
    }
    .duration {
    color: #FFA500; /* Orange *?
    }
  </style>
`;

//create a summary table for test results
const summaryTable = `
<table>
   <tr>
     <th>Metruc</th>
     <th>Count</th>
   </tr>
   <tr>
     <td>Total Tests</td>
     <td>${total}</td>
   </tr>
   <tr>
     <td class="passed">Passes</td>
     <td class="passed">${passed}</td>
   </tr>
   <tr>
     <td class="failed">Failed</td>
     <td class="failed">${failed}</td>
   </tr>
   <tr>
      <td>Retries</td>
      <td>${retries}</td>
   </tr>
</table>    
`;

// execution time details for each test case 
const executionTimeTable = executionTimes.length > 0?`
  <h2>Execution Times</h2>
  <table>
    <tr>
      <th>Test case</th>
      <th>Duration (ms)</th>
    </tr>
    ${executionTimes.map(time => `
    <tr>
      <td>${time.title}</td>
      <td class="duration">${time.duration}</td>
    </tr>
    `).join('')}
  </table>
` : '';

// Failed test cases
const failureTable = failures.length > 0? `
  <h2>Failed Test Cases</h2>
  <table>
    <tr>
      <th>Failed Test Cases</th>
      <th>Test File</th>
    </tr>
    ${failures.map(failure =>`
    <tr>
      <td class="failed">${failure.title}</td>
      <td class="failed">${failure.file}</td>
    </tr>`).join('')}
  </table>
  ` : '';

  //Email content with the summary, execution times, and failures
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: 'Test Suite Execution Results',
    html:`
    ${emailStyles}
    <h1>Test Results</h1>
    ${summaryTable}
    ${executionTimeTable}
    ${failureTable}
    `,
    attachments: reportFilePath ? [
        {
            filename: 'index.html',
            path: reportFilePath,
            contentType: 'text/html'
        }
    ] : []
  };
    

    try{
        await transporter.sendMail(mailOptions);
    }catch{error}{
        console.error('Failed to send email:', error);
        throw error;
    }
    };

    module.exports = sendResultsEmail;