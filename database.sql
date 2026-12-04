-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 04, 2026 at 04:08 PM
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
-- Database: `snippetlumina_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `languages`
--

CREATE TABLE `languages` (
  `language_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `languages`
--

INSERT INTO `languages` (`language_id`, `name`) VALUES
(5, 'CSS'),
(6, 'HTML'),
(2, 'JavaScript'),
(1, 'PHP'),
(3, 'Python'),
(4, 'SQL');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `report_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `snippet_id` int(11) NOT NULL,
  `reason` varchar(255) NOT NULL,
  `status` enum('pending','reviewed','dismissed') NOT NULL DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`report_id`, `user_id`, `snippet_id`, `reason`, `status`) VALUES
(2, 2, 23, 'Testing report feature', 'pending');

-- --------------------------------------------------------

--
-- Table structure for table `snippets`
--

CREATE TABLE `snippets` (
  `snippet_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `language_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `code` text NOT NULL,
  `visibility` enum('private','shared','public') NOT NULL DEFAULT 'private',
  `share_token` varchar(64) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `snippets`
--

INSERT INTO `snippets` (`snippet_id`, `user_id`, `language_id`, `title`, `code`, `visibility`, `share_token`, `created_at`) VALUES
(1, 2, 1, 'Private Database Connection', '<?php $conn = new mysqli(\"localhost\", \"root\", \"\", \"it304_local\"); ?>', 'private', NULL, '2026-11-25 08:48:42'),
(2, 2, 1, 'Shared PHP Example', '<?php echo \"This snippet is shared by link\"; ?>', 'shared', '96666662385fd72ad0c6fd8821eb558bcbf2f4d8d23e41fff69d52a5f3662f2c', '2026-11-25 08:48:42'),
(3, 3, 2, 'Public JavaScript Example', 'console.log(\"Hello World\");', 'public', NULL, '2026-11-25 08:48:42'),
(4, 2, 3, 'Public Python Example', 'print(\"Hello World\")', 'public', NULL, '2026-11-25 08:48:42'),
(5, 3, 1, 'Another Private Snippet', '<?php echo \"Private snippet\"; ?>', 'private', NULL, '2026-11-25 08:48:42'),
(7, 2, 1, 'Updated PHP Snippet', '<?php echo \'Hello from the updated snippet!\'; ?>', 'private', NULL, '2026-11-27 03:41:05'),
(8, 2, 1, 'Database Connection', '<?php\n$servername = \"localhost\";\n$username = \"root\";       // Default XAMPP username\n$password = \"\";           // Default XAMPP password is empty\n$dbname = \"my_database\";  // Replace with your database name\n\n// Create connection\n$conn = new mysqli($servername, $username, $password, $dbname);\n\nif ($conn->connect_error) {\n    die(\"Connection failed: \" . $conn->connect_error);\n}\n\necho \"Connected successfully!\";\n?>\n', 'private', NULL, '2026-12-04 03:38:11'),
(9, 2, 2, 'Copy Text To Clipboard', 'const copyToClipboard = async (text) => {\n  try {\n    await navigator.clipboard.writeText(text);\n    console.log(\"Copied!\");\n  } catch (err) {\n    console.error(\"Failed to copy:\", err);\n  }\n};', 'shared', '73a5ff22b07084dc0dc50c3d057c3db11788b1bef92ae5e231fefc7cbb830b2e', '2026-12-04 03:51:23'),
(11, 2, 3, 'HTTP Requests', 'import requests\n\n# GET Request\nresponse = requests.get(\"https://example.com\", timeout=10)\nresponse.raise_for_status()  # Raises an error for 4xx/5xx status codes\nusers = response.json()\n\n# POST Request\npayload = {\"name\": \"Alex\", \"role\": \"admin\"}\npost_res = requests.post(\"https://example.com\", json=payload, timeout=10)\n', 'shared', '33019c6f4b4a7921b48b48d7d9fdee6fdc34817aca11edf463abf448f919dd3d', '2026-12-04 04:09:23'),
(12, 2, 4, 'Test 1', 'This is a test', 'private', NULL, '2026-12-04 05:02:11'),
(13, 2, 2, 'Select users', 'SELECT * FROM users\nORDER BY username ASC;', 'private', NULL, '2026-12-04 06:41:21'),
(14, 3, 1, 'Current Date', '<?php\necho date(\"Y-m-d\");\n?>', 'public', NULL, '2026-12-04 06:42:53'),
(15, 3, 3, 'Add numbers', 'def add(a, b):\n    return a + b\n\nprint(add(5, 3))', 'public', NULL, '2026-12-04 06:43:27'),
(17, 3, 3, 'Palindrome Checker', 'def is_palindrome(text):\n    return text == text[::-1]\n\nprint(is_palindrome(\"level\"))', 'public', NULL, '2026-12-04 06:45:07'),
(18, 3, 2, 'Remove duplicates', 'const numbers = [1, 2, 2, 3, 4, 4];\nconst unique = [...new Set(numbers)];\n\nconsole.log(unique);', 'public', NULL, '2026-12-04 06:48:16'),
(19, 2, 4, 'Insert Student', 'INSERT INTO students (name, age)\nVALUES (\'John\', 21);', 'private', NULL, '2026-12-04 06:49:22'),
(20, 2, 3, 'Date & Time Formatting', 'from datetime import datetime, timedelta\n\nnow = datetime.now()\nformatted = now.strftime(\"%Y-%m-%d %I:%M %p\")  # e.g., \"2026-12-04 12:04 PM\"\n\n# Add 7 days\nnext_week = now + timedelta(days=7)\n', 'private', NULL, '2026-12-04 06:50:16'),
(21, 3, 3, 'JSON  Parsing & Saving', 'import json\n\ndata = {\"project\": \"Web App\", \"version\": 1.2, \"active\": True}\n\n# Save dictionary to JSON file\nwith open(\"config.json\", \"w\", encoding=\"utf-8\") as f:\n    json.dump(data, f, indent=4)\n\n# Load JSON file into Python dictionary\nwith open(\"config.json\", \"r\", encoding=\"utf-8\") as f:\n    loaded_data = json.load(f)\n', 'public', NULL, '2026-12-04 06:51:18'),
(22, 3, 2, 'Format currencies & Date', '// Format currency\nconst phpFormat = new Intl.NumberFormat(\"en-PH\", {\n  style: \"currency\",\n  currency: \"PHP\"\n}).format(1500.5); // \"₱1,500.50\"\n\n// Format date\nconst readableDate = new Intl.DateTimeFormat(\"en-US\", {\n  dateStyle: \"medium\"\n}).format(new Date()); // \"Dec 4, 2026\"\n', 'public', NULL, '2026-12-04 06:52:49'),
(23, 3, 2, 'Fetch API', '// GET Request\nasync function getData(url) {\n  try {\n    const response = await fetch(url);\n    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);\n    const data = await response.json();\n    console.log(data);\n  } catch (error) {\n    console.error(\"Fetch error:\", error);\n  }\n}\n\n// POST Request (Sending JSON)\nasync function postData(url, payload) {\n  const response = await fetch(url, {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/json\" },\n    body: JSON.stringify(payload)\n  });\n  return response.json();\n}\n', 'public', NULL, '2026-12-04 06:53:11'),
(24, 3, 2, 'URL Query Parameter', 'const params = new URLSearchParams(window.location.search);\nconst page = params.get(\"page\"); // \"2\"\n', 'public', NULL, '2026-12-04 06:53:58'),
(25, 2, 1, 'Paging test 1', 'This is a Test', 'private', NULL, '2026-12-04 06:54:50'),
(27, 3, 5, 'Perfect Centering', '/* Option A: Flexbox */\n.flex-center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n/* Option B: CSS Grid (Shortest) */\n.grid-center {\n  display: grid;\n  place-items: center;\n}\n', 'public', NULL, '2026-12-04 10:32:47'),
(29, 4, 1, 'Simple Login Validation', 'if (empty($username) || empty($password)) {\n    echo \"Required fields\";\n}', 'public', NULL, '2026-12-04 15:04:33'),
(30, 4, 2, 'Welcome Message', 'const username = \"member_three\";\nconsole.log(\"Welcome, \" + username);', 'public', NULL, '2026-12-04 15:05:23'),
(31, 4, 3, 'Check Even or Odd', 'number = 10\nprint(\"Even\" if number % 2 == 0 else \"Odd\")', 'private', NULL, '2026-12-04 15:05:58'),
(32, 4, 4, 'Get All Users', 'SELECT * FROM users;', 'public', NULL, '2026-12-04 15:06:28');

-- --------------------------------------------------------

--
-- Table structure for table `snippet_tags`
--

CREATE TABLE `snippet_tags` (
  `snippet_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `snippet_tags`
--

INSERT INTO `snippet_tags` (`snippet_id`, `tag_id`) VALUES
(1, 1),
(1, 2),
(2, 4),
(3, 4),
(4, 1),
(5, 3),
(12, 2),
(12, 4),
(13, 1),
(14, 4),
(15, 4),
(17, 2),
(19, 1),
(29, 3),
(29, 4),
(30, 4),
(31, 4),
(32, 1);

-- --------------------------------------------------------

--
-- Table structure for table `stars`
--

CREATE TABLE `stars` (
  `star_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `snippet_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stars`
--

INSERT INTO `stars` (`star_id`, `user_id`, `snippet_id`) VALUES
(16, 1, 15),
(17, 1, 22),
(8, 2, 11),
(7, 2, 12),
(13, 2, 15),
(14, 2, 22),
(15, 2, 27),
(2, 3, 4),
(11, 3, 15),
(10, 3, 22);

-- --------------------------------------------------------

--
-- Table structure for table `tags`
--

CREATE TABLE `tags` (
  `tag_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tags`
--

INSERT INTO `tags` (`tag_id`, `name`) VALUES
(2, 'authentication'),
(4, 'beginner'),
(1, 'database'),
(6, 'intermediate'),
(3, 'validation');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('member','admin') NOT NULL DEFAULT 'member'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `username`, `email`, `password`, `role`) VALUES
(1, 'admin', 'admin@example.com', '$2y$10$WzHIdL5mGfzLD9QdOMuQtuxVoW35xON1uDl13bFe9mkgRHSVauafy', 'admin'),
(2, 'member_one', 'member1@example.com', '$2y$10$Hxqmy/QczNjMjlmBwmYKduQHmtrAE7FOvoo0jS/dSwW6lDNTOeV.e', 'member'),
(3, 'member_two', 'member2@example.com', '$2y$10$ioCjXdAE89C442zanX5hguIJQ2VDIJLqcFST.eYvMAZ6bdWALWfvq', 'member'),
(4, 'member_three', 'member3@example.com', '$2y$10$pMj9XnD4kt0pekedhAUFTOkFF8lLcZY1ilSsuk4x4vPUsTkKWYbJG', 'member');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `languages`
--
ALTER TABLE `languages`
  ADD PRIMARY KEY (`language_id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`report_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `snippet_id` (`snippet_id`);

--
-- Indexes for table `snippets`
--
ALTER TABLE `snippets`
  ADD PRIMARY KEY (`snippet_id`),
  ADD UNIQUE KEY `share_token` (`share_token`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `language_id` (`language_id`);

--
-- Indexes for table `snippet_tags`
--
ALTER TABLE `snippet_tags`
  ADD PRIMARY KEY (`snippet_id`,`tag_id`),
  ADD KEY `tag_id` (`tag_id`);

--
-- Indexes for table `stars`
--
ALTER TABLE `stars`
  ADD PRIMARY KEY (`star_id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`snippet_id`),
  ADD KEY `snippet_id` (`snippet_id`);

--
-- Indexes for table `tags`
--
ALTER TABLE `tags`
  ADD PRIMARY KEY (`tag_id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `languages`
--
ALTER TABLE `languages`
  MODIFY `language_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `report_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `snippets`
--
ALTER TABLE `snippets`
  MODIFY `snippet_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `stars`
--
ALTER TABLE `stars`
  MODIFY `star_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `tags`
--
ALTER TABLE `tags`
  MODIFY `tag_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`snippet_id`) REFERENCES `snippets` (`snippet_id`) ON DELETE CASCADE;

--
-- Constraints for table `snippets`
--
ALTER TABLE `snippets`
  ADD CONSTRAINT `snippets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `snippets_ibfk_2` FOREIGN KEY (`language_id`) REFERENCES `languages` (`language_id`);

--
-- Constraints for table `snippet_tags`
--
ALTER TABLE `snippet_tags`
  ADD CONSTRAINT `snippet_tags_ibfk_1` FOREIGN KEY (`snippet_id`) REFERENCES `snippets` (`snippet_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `snippet_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`tag_id`) ON DELETE CASCADE;

--
-- Constraints for table `stars`
--
ALTER TABLE `stars`
  ADD CONSTRAINT `stars_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `stars_ibfk_2` FOREIGN KEY (`snippet_id`) REFERENCES `snippets` (`snippet_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
