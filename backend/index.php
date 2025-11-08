<?php
// backend/index.php - Simple test file to verify backend is working
header('Content-Type: application/json');

try {
    require_once 'config.php';
    require_once 'dbconnect.php';
    
    $db = Database::getInstance();
    
    echo json_encode([
        'success' => true,
        'message' => 'Backend is working!',
        'database' => $db->testConnection() ? 'Connected' : 'Failed',
        'session' => session_status() === PHP_SESSION_ACTIVE ? 'Active' : 'Inactive',
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Backend error: ' . $e->getMessage()
    ]);
}
?>