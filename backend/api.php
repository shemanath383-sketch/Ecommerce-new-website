<?php
// api.php - COMPLETE UPDATED VERSION WITH ORDER SUPPORT

// Clear any existing output
if (ob_get_length()) ob_clean();

// Set headers FIRST
header('Access-Control-Allow-Origin: http://localhost');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Start output buffering
ob_start();

try {
    // Include files with error handling
    $required_files = ['config.php', 'dbconnect.php'];
    foreach ($required_files as $file) {
        if (!file_exists($file)) {
            throw new Exception("Missing file: $file");
        }
        require_once $file;
    }
    
    // Now include class files
    $class_files = ['Product.class.php', 'User.class.php', 'Cart.class.php', 'Order.class.php'];
    foreach ($class_files as $file) {
        if (file_exists($file)) {
            require_once $file;
        }
    }

    // Get action
    $action = $_GET['action'] ?? '';
    
    // Get input data
    $input = [];
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
        if (strpos($contentType, 'application/json') !== false) {
            $input = json_decode(file_get_contents('php://input'), true) ?? [];
        } else {
            $input = $_POST;
        }
        $input = sanitize_input($input);
    }

    // Initialize classes
    $product = new Product();
    $user = new User();
    $cart = new Cart();
    $order = new Order();

    // Route actions
    switch ($action) {
        case 'get_products':
            $filters = [
                'category_id' => $_GET['category_id'] ?? '',
                'search' => $_GET['search'] ?? '',
                'sort_by' => $_GET['sort_by'] ?? 'name',
                'sort_order' => $_GET['sort_order'] ?? 'ASC'
            ];
            
            $products = $product->getProducts($filters);
            json_response([
                'success' => true,
                'products' => $products,
                'count' => count($products)
            ]);
            break;

        case 'get_categories':
            $categories = $product->getCategories();
            json_response([
                'success' => true,
                'categories' => $categories
            ]);
            break;

        case 'get_cart':
            $cart_data = $cart->getCartContents();
            json_response($cart_data);
            break;

        case 'add_to_cart':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Please login to add items to cart'], 401);
            }
            
            $product_id = $input['product_id'] ?? 0;
            $quantity = $input['quantity'] ?? 1;
            
            if (!$product_id || !is_numeric($product_id)) {
                json_response(['success' => false, 'message' => 'Invalid product ID'], 400);
            }
            
            $result = $cart->addToCart($product_id, $quantity);
            json_response($result);
            break;

        case 'update_cart':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Login required'], 401);
            }
            
            $product_id = $input['product_id'] ?? 0;
            $quantity = $input['quantity'] ?? 1;
            
            if (!$product_id || !is_numeric($product_id)) {
                json_response(['success' => false, 'message' => 'Invalid product ID'], 400);
            }
            
            $result = $cart->updateCartItem($product_id, $quantity);
            json_response($result);
            break;

        case 'remove_from_cart':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Login required'], 401);
            }
            
            $product_id = $input['product_id'] ?? 0;
            
            if (!$product_id || !is_numeric($product_id)) {
                json_response(['success' => false, 'message' => 'Invalid product ID'], 400);
            }
            
            $result = $cart->removeFromCart($product_id);
            json_response($result);
            break;

        case 'check_auth':
            $is_logged_in = $user->isLoggedIn();
            $current_user = $is_logged_in ? $user->getCurrentUser() : null;
            
            json_response([
                'success' => true,
                'is_logged_in' => $is_logged_in,
                'user' => $current_user
            ]);
            break;

        case 'get_cart_count':
            $count = $cart->getCartItemCount();
            json_response([
                'success' => true,
                'count' => $count
            ]);
            break;

        case 'clear_cart':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Login required'], 401);
            }
            
            $result = $cart->clearCart();
            json_response($result);
            break;

        case 'create_order':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Please login to place order'], 401);
            }
            
            // Validate required fields
            $required = ['fullname', 'email', 'phone', 'address'];
            foreach ($required as $field) {
                if (empty($input[$field])) {
                    json_response(['success' => false, 'message' => "Please fill in $field"], 400);
                }
            }
            
            $user_id = $_SESSION['user_id'];
            $result = $order->createOrder($user_id, $input);
            json_response($result);
            break;

        case 'get_orders':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Login required'], 401);
            }
            
            $user_id = $_SESSION['user_id'];
            $orders = $order->getUserOrders($user_id);
            json_response([
                'success' => true,
                'orders' => $orders
            ]);
            break;

        case 'get_order_details':
            if (!$user->isLoggedIn()) {
                json_response(['success' => false, 'message' => 'Login required'], 401);
            }
            
            $order_id = $_GET['order_id'] ?? $input['order_id'] ?? 0;
            $user_id = $_SESSION['user_id'];
            
            if (!$order_id || !is_numeric($order_id)) {
                json_response(['success' => false, 'message' => 'Invalid order ID'], 400);
            }
            
            $order_details = $order->getOrderDetails($order_id, $user_id);
            json_response([
                'success' => true,
                'order' => $order_details
            ]);
            break;

        default:
            json_response([
                'success' => true,
                'message' => 'E-commerce API is working',
                'endpoints' => [
                    'get_products', 'get_categories', 'get_cart', 'add_to_cart',
                    'update_cart', 'remove_from_cart', 'check_auth', 'get_cart_count',
                    'clear_cart', 'create_order', 'get_orders', 'get_order_details'
                ],
                'timestamp' => date('Y-m-d H:i:s')
            ]);
            break;
    }

} catch (Exception $e) {
    // Clear buffer and send error
    if (ob_get_length()) ob_clean();
    
    error_log("API Error: " . $e->getMessage());
    json_response([
        'success' => false,
        'message' => 'Server error occurred'
    ], 500);
}

// Clean buffer
if (ob_get_length()) ob_end_clean();
?>