<?php
class Cart {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    private function isUserLoggedIn() {
        return isset($_SESSION['user_logged_in']) && $_SESSION['user_logged_in'] === true;
    }

    private function getCurrentUserId() {
        return $_SESSION['user_id'] ?? null;
    }

    public function addToCart($product_id, $quantity = 1) {
        try {
            if (!$this->isUserLoggedIn()) {
                return ['success' => false, 'message' => 'Please login to add items to cart'];
            }

            $user_id = $this->getCurrentUserId();
            if (!$user_id) {
                return ['success' => false, 'message' => 'User session expired'];
            }

            // Validate quantity
            if ($quantity <= 0 || $quantity > 100) {
                return ['success' => false, 'message' => 'Invalid quantity'];
            }

            // Check if product exists
            $product = $this->db->fetch(
                "SELECT * FROM products WHERE id = ? AND is_active = 1",
                [$product_id]
            );

            if (!$product) {
                return ['success' => false, 'message' => 'Product not found'];
            }

            // Check if already in cart
            $existing = $this->db->fetch(
                "SELECT * FROM cart WHERE user_id = ? AND product_id = ?",
                [$user_id, $product_id]
            );

            if ($existing) {
                // Update quantity
                $this->db->execute(
                    "UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?",
                    [$quantity, $user_id, $product_id]
                );
            } else {
                // Add new item
                $this->db->execute(
                    "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
                    [$user_id, $product_id, $quantity]
                );
            }

            $cart_count = $this->getCartItemCount();

            return [
                'success' => true, 
                'message' => 'Product added to cart',
                'cart_count' => $cart_count
            ];

        } catch (Exception $e) {
            error_log("Add to cart error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to add product to cart'];
        }
    }

    public function getCartContents() {
        try {
            if (!$this->isUserLoggedIn()) {
                return ['success' => true, 'items' => [], 'total' => 0, 'item_count' => 0];
            }

            $user_id = $this->getCurrentUserId();
            
            $items = $this->db->fetchAll(
                "SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity 
                 FROM cart c 
                 JOIN products p ON c.product_id = p.id 
                 WHERE c.user_id = ? AND p.is_active = 1",
                [$user_id]
            );

            $total = 0;
            $item_count = 0;
            
            foreach ($items as &$item) {
                $item_total = $item['price'] * $item['quantity'];
                $total += $item_total;
                $item_count += $item['quantity'];
                $item['item_total'] = $item_total;
            }

            return [
                'success' => true,
                'items' => $items,
                'total' => $total,
                'item_count' => $item_count
            ];

        } catch (Exception $e) {
            error_log("Get cart error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to load cart'];
        }
    }

    public function updateCartItem($product_id, $quantity) {
        try {
            if (!$this->isUserLoggedIn()) {
                return ['success' => false, 'message' => 'Please login to update cart'];
            }

            $user_id = $this->getCurrentUserId();

            if ($quantity == 0) {
                return $this->removeFromCart($product_id);
            }

            // Update quantity
            $result = $this->db->execute(
                "UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?",
                [$quantity, $user_id, $product_id]
            );

            if ($result > 0) {
                $cart_data = $this->getCartContents();
                return [
                    'success' => true, 
                    'message' => 'Cart updated successfully',
                    'cart_data' => $cart_data
                ];
            } else {
                return ['success' => false, 'message' => 'Item not found in cart'];
            }

        } catch (Exception $e) {
            error_log("Update cart error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to update cart'];
        }
    }

    public function removeFromCart($product_id) {
        try {
            if (!$this->isUserLoggedIn()) {
                return ['success' => false, 'message' => 'Please login to modify cart'];
            }

            $user_id = $this->getCurrentUserId();

            $result = $this->db->execute(
                "DELETE FROM cart WHERE user_id = ? AND product_id = ?",
                [$user_id, $product_id]
            );

            if ($result > 0) {
                $cart_data = $this->getCartContents();
                return [
                    'success' => true, 
                    'message' => 'Item removed from cart',
                    'cart_data' => $cart_data
                ];
            } else {
                return ['success' => false, 'message' => 'Item not found in cart'];
            }

        } catch (Exception $e) {
            error_log("Remove from cart error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to remove item from cart'];
        }
    }

    public function getCartItemCount() {
        try {
            if (!$this->isUserLoggedIn()) {
                return 0;
            }

            $user_id = $this->getCurrentUserId();

            $result = $this->db->fetch(
                "SELECT SUM(quantity) as total_count FROM cart WHERE user_id = ?",
                [$user_id]
            );

            return $result['total_count'] ?? 0;

        } catch (Exception $e) {
            error_log("Get cart count error: " . $e->getMessage());
            return 0;
        }
    }

    public function clearCart() {
        try {
            if (!$this->isUserLoggedIn()) {
                return ['success' => false, 'message' => 'Please login to modify cart'];
            }

            $user_id = $this->getCurrentUserId();

            $this->db->execute("DELETE FROM cart WHERE user_id = ?", [$user_id]);

            return ['success' => true, 'message' => 'Cart cleared successfully'];

        } catch (Exception $e) {
            error_log("Clear cart error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to clear cart'];
        }
    }
}
?>