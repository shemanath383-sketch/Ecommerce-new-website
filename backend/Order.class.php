<?php
/**
 * Order Class - FIXED VERSION FOR USBWEBSERVER
 */

if (!defined('ECOMMERCE_ACCESS')) {
    define('ECOMMERCE_ACCESS', true);
}

require_once 'config.php';
require_once 'dbconnect.php';

class Order {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    /**
     * Create new order from cart - FIXED COLUMN NAMES
     */
    public function createOrder($user_id, $order_data) {
        try {
            // Get cart contents
            require_once 'Cart.class.php';
            $cart = new Cart();
            $cart_data = $cart->getCartContents();

            if (!$cart_data['success'] || empty($cart_data['items'])) {
                return ['success' => false, 'message' => 'Your cart is empty'];
            }

            // Generate order number
            $order_number = 'ORD' . date('YmdHis') . rand(100, 999);

            // Calculate amounts
            $subtotal = $cart_data['total'];
            $shipping = 40.00; // Fixed shipping
            $tax = $subtotal * 0.05; // 5% tax
            $total_amount = $subtotal + $shipping + $tax;

            // DEBUG: Log order data
            error_log("Creating order for user: $user_id, Total: $total_amount");

            // Create order - FIXED COLUMN NAMES to match your database schema
            $sql = "INSERT INTO orders (user_id, order_number, total_amount, shipping_amount, tax_amount, final_amount, 
                    payment_method, shipping_address, status, order_date) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())";
            
            $order_id = $this->db->insert($sql, [
                $user_id,
                $order_number,
                $subtotal,
                $shipping,
                $tax,
                $total_amount,
                $order_data['payment_method'] ?? 'cash_on_delivery',
                $order_data['address']
            ]);

            if (!$order_id) {
                throw new Exception('Failed to insert order record');
            }

            // DEBUG: Log order ID
            error_log("Order created with ID: $order_id");

            // Create order items
            foreach ($cart_data['items'] as $item) {
                $sql = "INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) 
                        VALUES (?, ?, ?, ?, ?, ?)";
                
                $item_result = $this->db->execute($sql, [
                    $order_id,
                    $item['product_id'],
                    $item['name'],
                    $item['quantity'],
                    $item['price'],
                    $item['item_total']
                ]);

                if (!$item_result) {
                    error_log("Failed to insert order item for product: " . $item['product_id']);
                    // Continue with other items rather than failing completely
                }

                // Update product stock
                $this->updateStock($item['product_id'], $item['quantity']);
            }

            // Clear cart
            $cart->clearCart();

            return [
                'success' => true,
                'order_id' => $order_id,
                'order_number' => $order_number,
                'total' => $total_amount,
                'message' => 'Order placed successfully! Your order number is ' . $order_number
            ];

        } catch (Exception $e) {
            error_log("Create order error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to create order: ' . $e->getMessage()];
        }
    }

    /**
     * Update product stock (DECREASE stock when order is placed)
     */
    private function updateStock($product_id, $quantity) {
        try {
            $sql = "UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?";
            $result = $this->db->execute($sql, [$quantity, $product_id, $quantity]);
            
            if ($result === 0) {
                error_log("Insufficient stock for product: $product_id");
            }
        } catch (Exception $e) {
            error_log("Update stock error: " . $e->getMessage());
        }
    }

    /**
     * Get user orders
     */
    public function getUserOrders($user_id) {
        try {
            $sql = "SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC";
            $orders = $this->db->fetchAll($sql, [$user_id]);
            
            // Format amounts for display
            foreach ($orders as &$order) {
                $order['final_amount_formatted'] = '₹' . number_format($order['final_amount'], 2);
                $order['order_date_formatted'] = date('M j, Y g:i A', strtotime($order['order_date']));
            }
            
            return $orders;
        } catch (Exception $e) {
            error_log("Get user orders error: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Get order details with items
     */
    public function getOrderDetails($order_id, $user_id = null) {
        try {
            // Get order basic info
            $sql = "SELECT * FROM orders WHERE id = ?";
            $params = [$order_id];
            
            if ($user_id) {
                $sql .= " AND user_id = ?";
                $params[] = $user_id;
            }
            
            $order = $this->db->fetch($sql, $params);
            
            if (!$order) {
                return null;
            }

            // Get order items
            $sql = "SELECT oi.*, p.image_url 
                    FROM order_items oi 
                    LEFT JOIN products p ON oi.product_id = p.id 
                    WHERE oi.order_id = ?";
            $order['items'] = $this->db->fetchAll($sql, [$order_id]);

            // Format amounts
            $order['final_amount_formatted'] = '₹' . number_format($order['final_amount'], 2);
            $order['total_amount_formatted'] = '₹' . number_format($order['total_amount'], 2);
            $order['shipping_amount_formatted'] = '₹' . number_format($order['shipping_amount'], 2);
            $order['tax_amount_formatted'] = '₹' . number_format($order['tax_amount'], 2);
            $order['order_date_formatted'] = date('F j, Y \a\t g:i A', strtotime($order['order_date']));

            return $order;

        } catch (Exception $e) {
            error_log("Get order details error: " . $e->getMessage());
            return null;
        }
    }
 }
?>