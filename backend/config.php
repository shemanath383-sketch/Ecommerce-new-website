<?php
// config.php - ULTRA FIXED VERSION

// Prevent direct access
if (!defined('ECOMMERCE_ACCESS')) {
    define('ECOMMERCE_ACCESS', true);
}

// CRITICAL: Turn off error display for production
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL & ~E_NOTICE);

// Database Configuration - UPDATE WITH YOUR XAMPP CREDENTIALS
define('DB_HOST', 'localhost');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'ecommerce_db');
define('DB_CHARSET', 'utf8mb4');

// Site Configuration
define('SITE_NAME', 'FreshCart - Organic Store');
define('SITE_URL', 'http://localhost/ecommerce1_updated');
define('SITE_PATH', $_SERVER['DOCUMENT_ROOT'] . '/ecommerce1_updated');

// Security Configuration
define('SESSION_TIMEOUT', 7200);

// Set timezone
date_default_timezone_set('Asia/Kolkata');

// Session Configuration - FIXED
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => SESSION_TIMEOUT,
        'path' => '/',
        'domain' => 'localhost',
        'secure' => false,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}

// CSRF Protection
if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/**
 * JSON response function - ULTRA SAFE
 */
function json_response($data, $status_code = 200) {
    // Clear ALL output buffers
    while (ob_get_level()) {
        ob_end_clean();
    }
    
    http_response_code($status_code);
    header('Content-Type: application/json; charset=utf-8');
    
    // Ensure we only output JSON
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        $json = json_encode(['success' => false, 'message' => 'JSON encoding error']);
    }
    
    echo $json;
    exit();
}

/**
 * Sanitize input data
 */
function sanitize_input($data) {
    if (is_array($data)) {
        return array_map('sanitize_input', $data);
    }
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

// Error handler for fatal errors
function handle_fatal_error() {
    $error = error_get_last();
    if ($error !== NULL && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        json_response([
            'success' => false,
            'message' => 'Internal server error occurred'
        ], 500);
    }
}

register_shutdown_function('handle_fatal_error');
?>