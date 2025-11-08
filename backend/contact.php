<?php
// contact.php - SIMPLIFIED WORKING VERSION

// Clear buffer and set headers
if (ob_get_length()) ob_clean();

header('Access-Control-Allow-Origin: http://localhost');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Start buffer
ob_start();

try {
    // Only process POST requests
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method');
    }

    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    // Get form data
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $message = trim($input['message'] ?? '');

    // Validate required fields
    if (empty($name) || empty($email) || empty($message)) {
        throw new Exception('All fields are required');
    }

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email address');
    }

    // Sanitize data
    $name = htmlspecialchars($name);
    $email = htmlspecialchars($email);
    $message = htmlspecialchars($message);

    // Prepare email content (you can replace this with database storage)
    $to = 'admin@freshcart.local';
    $subject = 'Contact Form Submission - FreshCart';
    $body = "
    Name: $name
    Email: $email
    
    Message:
    $message
    
    ---
    Sent from FreshCart Contact Form
    ";

    $headers = "From: no-reply@freshcart.local\r\n";
    $headers .= "Reply-To: $email\r\n";

    // Try to send email (commented out for testing - you can enable it later)
    /*
    if (mail($to, $subject, $body, $headers)) {
        $response = ['success' => true, 'message' => 'Thank you! Your message has been sent.'];
    } else {
        throw new Exception('Failed to send message. Please try again later.');
    }
    */
    
    // For now, just return success (simulate email sent)
    $response = [
        'success' => true, 
        'message' => 'Thank you! Your message has been sent successfully.',
        'data' => [
            'name' => $name,
            'email' => $email,
            'timestamp' => date('Y-m-d H:i:s')
        ]
    ];

} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => $e->getMessage()
    ];
}

// Clean buffer and output JSON
if (ob_get_length()) ob_clean();
echo json_encode($response);
?>