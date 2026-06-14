// src/utils/sendEmail.js

const nodemailer = require('nodemailer');

/**
 * Sends an email using Nodemailer.
 * Used for: password reset emails.
 *
 * @param {Object} options
 * @param {string} options.to      - recipient email
 * @param {string} options.subject - email subject
 * @param {string} options.html    - HTML body
 */
const sendEmail = async ({ to, subject, html }) => {
  // Create a transporter (the email sending service)
  const transporter = nodemailer.createTransport({
    host:   process.env.EMAIL_HOST,
    port:   process.env.EMAIL_PORT,
    secure: false, // true for port 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from:    `"CampusCart" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;