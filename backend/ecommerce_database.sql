-- E-commerce Database Schema
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- Create database
CREATE DATABASE IF NOT EXISTS `ecommerce_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ecommerce_db`;

-- Users table
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL UNIQUE,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `first_name` varchar(50) DEFAULT NULL,
  `last_name` varchar(50) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(50) DEFAULT NULL,
  `state` varchar(50) DEFAULT NULL,
  `postal_code` varchar(10) DEFAULT NULL,
  `country` varchar(50) DEFAULT 'India',
  `is_active` tinyint(1) DEFAULT 1,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_username` (`username`),
  KEY `idx_email` (`email`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categories table
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Products table
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock_quantity` int(11) DEFAULT 0,
  `min_stock_level` int(11) DEFAULT 5,
  `sku` varchar(50) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `is_featured` tinyint(1) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_products_category` (`category_id`),
  KEY `idx_active` (`is_active`),
  KEY `idx_featured` (`is_featured`),
  KEY `idx_price` (`price`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cart table
CREATE TABLE `cart` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_product` (`user_id`, `product_id`),
  KEY `fk_cart_user` (`user_id`),
  KEY `fk_cart_product` (`product_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders table
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_number` varchar(50) NOT NULL UNIQUE,
  `status` enum('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
  `total_amount` decimal(10,2) NOT NULL,
  `tax_amount` decimal(10,2) DEFAULT 0.00,
  `shipping_amount` decimal(10,2) DEFAULT 0.00,
  `discount_amount` decimal(10,2) DEFAULT 0.00,
  `final_amount` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) DEFAULT 'cash_on_delivery',
  `payment_status` enum('pending','paid','failed') DEFAULT 'pending',
  `shipping_address` text DEFAULT NULL,
  `billing_address` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `order_date` timestamp DEFAULT CURRENT_TIMESTAMP,
  `shipped_date` timestamp NULL DEFAULT NULL,
  `delivered_date` timestamp NULL DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_order_number` (`order_number`),
  KEY `fk_orders_user` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_order_date` (`order_date`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order items table
CREATE TABLE `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_sku` varchar(50) DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_order_items_order` (`order_id`),
  KEY `fk_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample categories
INSERT INTO `categories` (`category_name`, `description`, `image_url`) VALUES
('Vegetables', 'Fresh and organic vegetables', 'assets/images/vegetables png.png'),
('Fruits', 'Seasonal fresh fruits', 'assets/images/fruits background.jpg'),
('Dry Foods', 'Healthy dry foods and nuts', 'assets/images/dry foods png.png'),
('Millets', 'Rice and grain products', 'assets/images/millets png.png'),
('Protein Powder', 'Organic protein supplements', 'assets/images/Gym Protein.jpg'),
('Dairy Products', 'Organic dairy items', 'assets/images/Organic dairy product pg.jpg');

-- Insert sample products
INSERT INTO `products` (`category_id`, `name`, `description`, `price`, `stock_quantity`, `image_url`, `is_featured`) VALUES
-- Fruits
(2, 'Apricots', 'Fresh organic apricots', 120.00, 50, 'assets/images/Apricots.jpg', 1),
(2, 'Apple', 'Premium quality apples', 150.00, 100, 'assets/images/apple.jpg', 1),
(2, 'Banana', 'Fresh bananas per dozen', 60.00, 80, 'assets/images/banana.png', 1),
(2, 'Orange', 'Juicy oranges', 100.00, 60, 'assets/images/Orange.jpg', 0),
(2, 'Mango', 'Sweet mangoes', 200.00, 40, 'assets/images/Mengo.png', 1),
(2, 'Grapes', 'Fresh grapes', 180.00, 30, 'assets/images/grapes.jpg', 0),

-- Vegetables
(1, 'Tomato', 'Fresh organic tomatoes', 40.00, 100, 'assets/images/Tomoto.png', 1),
(1, 'Onion', 'Premium onions', 30.00, 120, 'assets/images/Onion.png', 0),
(1, 'Potato', 'Fresh potatoes', 25.00, 150, 'assets/images/Potato.png', 0),
(1, 'Carrot', 'Organic carrots', 50.00, 80, 'assets/images/corrot.jpg', 1),
(1, 'Cucumber', 'Fresh cucumbers', 35.00, 70, 'assets/images/cukkumber.jpg', 0),
(1, 'Spinach', 'Fresh spinach leaves', 20.00, 60, 'assets/images/Spinach.png.jpg', 1),

-- Dry Foods
(3, 'Almonds', 'Premium quality almonds', 800.00, 25, 'assets/images/Almonds.jpg', 1),
(3, 'Cashews', 'Organic cashews', 900.00, 20, 'assets/images/Cashews.jpg', 1),
(3, 'Walnuts', 'Fresh walnuts', 1200.00, 15, 'assets/images/Walnuts.jpg', 1),
(3, 'Dates', 'Sweet dates', 300.00, 40, 'assets/images/Dates.jpg', 0),
(3, 'Raisins', 'Premium raisins', 250.00, 35, 'assets/images/Raisins.jpg', 0),

-- Millets
(4, 'Barnyard Millets', 'Organic barnyard millets', 150.00, 30, 'assets/images/Barnyard Millets.jpg', 0),
(4, 'Finger Millets', 'Healthy finger millets', 120.00, 35, 'assets/images/Finger Millets.jpg', 1),
(4, 'Foxtail Millets', 'Premium foxtail millets', 140.00, 25, 'assets/images/Foxtail Millets.jpg', 0),
(4, 'Brown Rice', 'Organic brown rice', 80.00, 100, 'assets/images/Brown Rice.png', 1),
(4, 'Basmati Rice', 'Premium basmati rice', 120.00, 80, 'assets/images/Basmati Rice.jpg', 0),

-- Protein Powder
(5, 'Whey Protein', 'Premium whey protein', 2500.00, 20, 'assets/images/Organic Whey Protein.jpg', 1),
(5, 'Plant Protein', 'Organic plant protein', 2200.00, 15, 'assets/images/Organic Plant-based protein powder.jpg', 1),
(5, 'Pea Protein', 'Pure pea protein', 2000.00, 18, 'assets/images/Organic Pea protein powder.jpg', 0),

-- Dairy Products
(6, 'Organic Milk', 'Fresh organic cow milk', 60.00, 50, 'assets/images/Organic Cow millk.jpg', 1),
(6, 'Organic Butter', 'Pure organic butter', 300.00, 30, 'assets/images/Organic Butter.jpg', 1),
(6, 'Organic Cheese', 'Premium organic cheese', 400.00, 25, 'assets/images/Organic Cheese.jpg', 0),
(6, 'Organic Paneer', 'Fresh organic paneer', 250.00, 35, 'assets/images/Organic Panner.jpg', 1);

-- Create indexes for better performance
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_orders_user_date ON orders(user_id, order_date);
CREATE INDEX idx_order_items_product ON order_items(product_id);

COMMIT;

-- Create a test user (password: 'password123')
INSERT INTO `users` (`username`, `email`, `password`, `first_name`, `last_name`) VALUES 
('testuser', 'test@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Test', 'User');

-- Display success message
SELECT 'Database schema created successfully!' as message;