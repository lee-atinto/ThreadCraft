-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 14, 2026 at 05:51 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `design_app_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `designs`
--

CREATE TABLE `designs` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `title` varchar(150) NOT NULL,
  `custom_text` text DEFAULT NULL,
  `design_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`design_json`)),
  `preview_upload_id` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `error_logs`
--

CREATE TABLE `error_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `error_category` enum('UPLOAD','RENDERING','API','AUTH','SYSTEM') NOT NULL,
  `http_status` smallint(5) UNSIGNED DEFAULT NULL,
  `reason` text NOT NULL,
  `context_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`context_json`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `error_logs`
--

INSERT INTO `error_logs` (`id`, `user_id`, `error_category`, `http_status`, `reason`, `context_json`, `created_at`) VALUES
(1, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 17:22:00'),
(2, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 17:24:36'),
(3, NULL, 'API', 400, 'The design price is invalid.', NULL, '2026-12-11 17:25:31'),
(4, NULL, 'API', 400, 'The design price is invalid.', NULL, '2026-12-11 17:26:05'),
(5, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 17:46:41'),
(6, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 17:59:42'),
(7, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:00:02'),
(8, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:06:17'),
(9, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:06:17'),
(10, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:06:17'),
(11, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:06:42'),
(12, NULL, 'API', 404, 'The requested API endpoint was not found.', NULL, '2026-12-11 18:06:42'),
(13, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:09:02'),
(14, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:09:20'),
(15, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:09:20'),
(16, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:10:31'),
(17, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:10:32'),
(18, NULL, 'API', 400, 'Enter a valid name, email, and password (8 to 128 characters).', NULL, '2026-12-11 18:10:32'),
(19, NULL, 'API', 409, 'This email is already registered.', NULL, '2026-12-11 18:10:33'),
(20, NULL, 'AUTH', 401, 'Login rejected.', NULL, '2026-12-11 18:10:33'),
(21, NULL, 'AUTH', 401, 'Login rejected.', NULL, '2026-12-11 18:10:35'),
(23, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:10:37'),
(28, NULL, 'AUTH', 401, 'Login rejected.', NULL, '2026-12-11 18:14:05'),
(30, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:42:15'),
(31, NULL, 'API', 401, 'Please log in to continue.', NULL, '2026-12-11 18:42:18'),
(32, NULL, 'AUTH', 401, 'Login rejected.', NULL, '2026-12-11 18:42:28'),
(33, NULL, 'AUTH', 401, 'Login rejected.', NULL, '2026-12-11 18:42:31');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `design_id` int(10) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `history_logs`
--

CREATE TABLE `history_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `design_id` int(10) UNSIGNED DEFAULT NULL,
  `action_type` enum('CREATED','UPDATED','DELETED','VIEWED','EXPORTED','UPLOADED') NOT NULL,
  `details` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `uploads`
--

CREATE TABLE `uploads` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `stored_filename` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `file_size_bytes` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(7, 'customer', 'customer@gmail.com', '$2y$10$RpLQU77ThlHjO5d.wGpwxeBa9Ed0sLnLl9utsYvCjeNllw9A1Olry', 'customer', 1, '2026-12-11 18:43:06', '2026-12-11 18:43:06');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `designs`
--
ALTER TABLE `designs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_designs_user` (`user_id`),
  ADD KEY `fk_designs_preview` (`preview_upload_id`);

--
-- Indexes for table `error_logs`
--
ALTER TABLE `error_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_error_logs_time` (`created_at`),
  ADD KEY `idx_error_logs_user` (`user_id`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_design_fav` (`user_id`,`design_id`),
  ADD KEY `fk_fav_design` (`design_id`);

--
-- Indexes for table `history_logs`
--
ALTER TABLE `history_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_history_user_time` (`user_id`,`created_at`),
  ADD KEY `fk_history_design` (`design_id`);

--
-- Indexes for table `uploads`
--
ALTER TABLE `uploads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_uploads_user` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `designs`
--
ALTER TABLE `designs`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `error_logs`
--
ALTER TABLE `error_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `history_logs`
--
ALTER TABLE `history_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `uploads`
--
ALTER TABLE `uploads`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `designs`
--
ALTER TABLE `designs`
  ADD CONSTRAINT `fk_designs_preview` FOREIGN KEY (`preview_upload_id`) REFERENCES `uploads` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_designs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `error_logs`
--
ALTER TABLE `error_logs`
  ADD CONSTRAINT `fk_error_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `fk_fav_design` FOREIGN KEY (`design_id`) REFERENCES `designs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `history_logs`
--
ALTER TABLE `history_logs`
  ADD CONSTRAINT `fk_history_design` FOREIGN KEY (`design_id`) REFERENCES `designs` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_history_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `uploads`
--
ALTER TABLE `uploads`
  ADD CONSTRAINT `fk_uploads_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
