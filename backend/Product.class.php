<?php
class Product {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getProducts($filters = []) {
        try {
            $sql = "SELECT p.*, c.category_name FROM products p 
                    LEFT JOIN categories c ON p.category_id = c.id 
                    WHERE p.is_active = 1";
            $params = [];
            
            if (!empty($filters['category_id'])) {
                $sql .= " AND p.category_id = ?";
                $params[] = $filters['category_id'];
            }

            if (!empty($filters['search'])) {
                $sql .= " AND (p.name LIKE ? OR p.description LIKE ?)";
                $search_term = '%' . $filters['search'] . '%';
                $params[] = $search_term;
                $params[] = $search_term;
            }

            $sql .= " ORDER BY p.name ASC";
            
            if (isset($filters['limit'])) {
                $sql .= " LIMIT ?";
                $params[] = (int)$filters['limit'];
            }

            return $this->db->fetchAll($sql, $params);
        } catch (Exception $e) {
            error_log("Get products error: " . $e->getMessage());
            return [];
        }
    }

    public function getCategories() {
        try {
            $sql = "SELECT * FROM categories WHERE is_active = 1 ORDER BY category_name ASC";
            return $this->db->fetchAll($sql);
        } catch (Exception $e) {
            error_log("Get categories error: " . $e->getMessage());
            return [];
        }
    }

    public function getProductById($product_id) {
        try {
            $sql = "SELECT p.*, c.category_name FROM products p 
                    LEFT JOIN categories c ON p.category_id = c.id 
                    WHERE p.id = ? AND p.is_active = 1";
            return $this->db->fetch($sql, [$product_id]);
        } catch (Exception $e) {
            error_log("Get product error: " . $e->getMessage());
            return null;
        }
    }
}
?>