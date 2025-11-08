<?php
// register.php - FIXED AUTH ENDPOINT

// Clear buffer
if (ob_get_length()) ob_clean();

// Headers FIRST
header('Access-Control-Allow-Origin: http://localhost');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Start buffer
ob_start();

$response = ['success' => false, 'message' => ''];

try {
    require_once 'config.php';
    require_once 'dbconnect.php';

    $db = Database::getInstance();
    $pdo = $db->getConnection();

    // Get input
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }
    
    $action = $_GET['action'] ?? $input['action'] ?? '';

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        switch ($action) {
            case 'register':
                $username = trim($input['username'] ?? '');
                $email = trim($input['email'] ?? '');
                $password = $input['password'] ?? '';
                $first_name = trim($input['first_name'] ?? '');
                $last_name = trim($input['last_name'] ?? '');

                if (empty($username) || empty($email) || empty($password)) {
                    $response['message'] = 'Username, email and password are required';
                    break;
                }
                
                if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $response['message'] = 'Invalid email format';
                    break;
                }
                
                if (strlen($password) < 6) {
                    $response['message'] = 'Password must be at least 6 characters';
                    break;
                }

                // Check if user exists
                $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
                $stmt->execute([$username, $email]);
                
                if ($stmt->fetch()) {
                    $response['message'] = 'Username or email already exists';
                    break;
                }

                // Create user
                $hashed_password = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("INSERT INTO users (username, email, password, first_name, last_name) VALUES (?, ?, ?, ?, ?)");
                
                if ($stmt->execute([$username, $email, $hashed_password, $first_name, $last_name])) {
                    $response['success'] = true;
                    $response['message'] = 'Registration successful! You can now login.';
                } else {
                    $response['message'] = 'Registration failed. Please try again.';
                }
                break;
                
            case 'login':
                $username = trim($input['username'] ?? '');
                $password = $input['password'] ?? '';

                if (empty($username) || empty($password)) {
                    $response['message'] = 'Username and password are required';
                    break;
                }

                // Find user
                $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? OR email = ?");
                $stmt->execute([$username, $username]);
                $user = $stmt->fetch();

                if ($user && password_verify($password, $user['password'])) {
                    $_SESSION['user_id'] = $user['id'];
                    $_SESSION['username'] = $user['username'];
                    $_SESSION['email'] = $user['email'];
                    $_SESSION['first_name'] = $user['first_name'];
                    $_SESSION['last_name'] = $user['last_name'];
                    $_SESSION['user_logged_in'] = true;

                    $response['success'] = true;
                    $response['message'] = 'Login successful!';
                    $response['user'] = [
                        'id' => $user['id'],
                        'username' => $user['username'],
                        'email' => $user['email'],
                        'first_name' => $user['first_name'],
                        'last_name' => $user['last_name']
                    ];
                } else {
                    $response['message'] = 'Invalid username or password';
                }
                break;
                
            case 'logout':
                session_destroy();
                $response['success'] = true;
                $response['message'] = 'Logged out successfully';
                break;
                
            case 'check_auth':
                if (isset($_SESSION['user_logged_in']) && $_SESSION['user_logged_in'] === true) {
                    $response['success'] = true;
                    $response['user'] = [
                        'id' => $_SESSION['user_id'],
                        'username' => $_SESSION['username'],
                        'email' => $_SESSION['email'],
                        'first_name' => $_SESSION['first_name'],
                        'last_name' => $_SESSION['last_name']
                    ];
                } else {
                    $response['success'] = false;
                    $response['message'] = 'Not authenticated';
                }
                break;
                
            default:
                $response['message'] = 'Invalid action';
                break;
        }
    } else {
        $response['message'] = 'Method not allowed';
    }

} catch (Exception $e) {
    error_log("Auth error: " . $e->getMessage());
    $response['message'] = 'Server error occurred';
}

// Clean buffer and output
if (ob_get_length()) ob_clean();
echo json_encode($response);
?>