-- =====================================================================
-- Software Employees Association (SEA) - MySQL / MariaDB Schema
-- Compatible with GoDaddy cPanel Hosting (MySQL 5.7+ / 8.0 / MariaDB)
-- Import via GoDaddy cPanel -> phpMyAdmin
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(32) NOT NULL DEFAULT '',
  `whatsapp` VARCHAR(32) DEFAULT NULL,
  `company` VARCHAR(191) DEFAULT NULL,
  `designation` VARCHAR(191) DEFAULT NULL,
  `role` ENUM('member', 'admin') NOT NULL DEFAULT 'member',
  `involve_role` VARCHAR(32) DEFAULT 'Member',
  `tier` ENUM('standard', 'premium') NOT NULL DEFAULT 'standard',
  `joined_date` VARCHAR(32) NOT NULL,
  `valid_until` VARCHAR(32) NOT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `avatar` LONGTEXT DEFAULT NULL,
  `state` VARCHAR(100) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `area` VARCHAR(120) DEFAULT NULL,
  `sector` VARCHAR(120) DEFAULT NULL,
  `functional_area` VARCHAR(120) DEFAULT NULL,
  `experience` VARCHAR(64) DEFAULT NULL,
  `skills` LONGTEXT DEFAULT NULL,
  `interests` LONGTEXT DEFAULT NULL,
  `interest_circles` LONGTEXT DEFAULT NULL,
  `languages` LONGTEXT DEFAULT NULL,
  `directory_opt_in` TINYINT(1) NOT NULL DEFAULT 0,
  `volunteer_hours` INT NOT NULL DEFAULT 0,
  `application_status` VARCHAR(32) DEFAULT 'Approved',
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`),
  UNIQUE KEY `uk_users_member_id` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `member_applications` (
  `id` VARCHAR(64) NOT NULL,
  `application_number` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  `full_name` VARCHAR(191) NOT NULL,
  `mobile` VARCHAR(32) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `join_as` VARCHAR(32) NOT NULL DEFAULT 'Member',
  `submitted_at` VARCHAR(64) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_app_number` (`application_number`),
  KEY `idx_app_email` (`email`),
  KEY `idx_app_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `events` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `event_date` VARCHAR(64) NOT NULL,
  `event_time` VARCHAR(64) NOT NULL,
  `location` VARCHAR(191) NOT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `is_online` TINYINT(1) NOT NULL DEFAULT 0,
  `type` ENUM('free', 'paid') NOT NULL DEFAULT 'free',
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `rsvp_count` INT NOT NULL DEFAULT 0,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `members_only` TINYINT(1) NOT NULL DEFAULT 0,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_events_members_only` (`members_only`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `event_tickets` (
  `ticket_id` VARCHAR(64) NOT NULL,
  `event_id` VARCHAR(64) NOT NULL,
  `event_title` VARCHAR(255) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `user_name` VARCHAR(191) NOT NULL,
  `user_email` VARCHAR(191) NOT NULL,
  `user_member_id` VARCHAR(64) NOT NULL,
  `amount_paid` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `date_purchased` VARCHAR(32) NOT NULL,
  `email_sent` TINYINT(1) NOT NULL DEFAULT 0,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ticket_id`),
  KEY `idx_tickets_event` (`event_id`),
  KEY `idx_tickets_email` (`user_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `donations` (
  `id` VARCHAR(64) NOT NULL,
  `receipt_id` VARCHAR(64) NOT NULL,
  `donor_name` VARCHAR(191) NOT NULL,
  `donor_email` VARCHAR(191) NOT NULL,
  `donor_phone` VARCHAR(32) DEFAULT NULL,
  `donor_city` VARCHAR(100) DEFAULT NULL,
  `member_id` VARCHAR(64) DEFAULT NULL,
  `donor_type` VARCHAR(32) NOT NULL DEFAULT 'Public Supporter',
  `amount` DECIMAL(12, 2) NOT NULL,
  `currency` VARCHAR(8) NOT NULL DEFAULT 'INR',
  `purpose` VARCHAR(191) NOT NULL,
  `note` TEXT DEFAULT NULL,
  `payment_gateway` VARCHAR(64) NOT NULL,
  `payment_id` VARCHAR(128) NOT NULL,
  `order_id` VARCHAR(128) DEFAULT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'paid',
  `email_status` VARCHAR(32) NOT NULL DEFAULT 'queued_local',
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_donation_receipt` (`receipt_id`),
  KEY `idx_donation_email` (`donor_email`),
  KEY `idx_donation_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `news` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `published_date` VARCHAR(64) NOT NULL,
  `author` VARCHAR(191) NOT NULL,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `jobs` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `company` VARCHAR(191) NOT NULL,
  `location` VARCHAR(120) NOT NULL,
  `work_mode` VARCHAR(32) NOT NULL,
  `posted_by` VARCHAR(191) NOT NULL,
  `posted_date` VARCHAR(64) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `civic_concerns` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `member_id` VARCHAR(64) DEFAULT NULL,
  `city_area` VARCHAR(191) NOT NULL,
  `concern_type` VARCHAR(120) NOT NULL,
  `status` VARCHAR(64) NOT NULL DEFAULT 'Under Review',
  `submitted_at` VARCHAR(64) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `campaigns` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `signatures_count` INT NOT NULL DEFAULT 0,
  `goal_count` INT NOT NULL DEFAULT 500,
  `status` VARCHAR(32) NOT NULL DEFAULT 'active',
  `payload` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) DEFAULT NULL,
  `whatsapp` TINYINT(1) NOT NULL DEFAULT 0,
  `subscribed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_newsletter_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `form_submissions` (
  `id` VARCHAR(64) NOT NULL,
  `form_type` VARCHAR(64) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `submitted_at` VARCHAR(64) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_form_type` (`form_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
