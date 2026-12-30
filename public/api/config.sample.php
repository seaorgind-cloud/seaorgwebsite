<?php
/**
 * GoDaddy MySQL & Mail Configuration Template
 * Copy or rename this file to `config.php` in `/public_html/api/config.php`
 * and fill in your GoDaddy cPanel MySQL database credentials.
 */
return [
  'db_host' => 'localhost',
  'db_name' => 'YOUR_GODADDY_DB_NAME',
  'db_user' => 'YOUR_GODADDY_DB_USER',
  'db_pass' => 'YOUR_GODADDY_DB_PASSWORD',
  'from_email' => 'seaorgind@gmail.com',
  'from_name' => 'Software Employees Association (SEA)',
  // Domain-matched From address used by PHP mail() (prevents Gmail DMARC drops)
  'mail_sender_email' => 'noreply@seaorg.in',
  // Optional HTTPS Email API (e.g. Resend / Brevo)
  'email_api_url' => '',
  'email_api_token' => '',
  // Optional WhatsApp OTP Gateway (Meta Cloud API or provider webhook endpoint)
  'whatsapp_api_url' => '',
  'whatsapp_api_token' => '',
  // Razorpay Payment Gateway (Public Key ID + Server Key Secret for Orders)
  'razorpay_key_id' => '',
  'razorpay_key_secret' => '',
];
