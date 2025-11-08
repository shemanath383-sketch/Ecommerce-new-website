<?php
/**
 * Database Connection Class - UPDATED FOR USBWEBSERVER
 */

if (!defined('ECOMMERCE_ACCESS')) {
    define('ECOMMERCE_ACCESS', true);
}

class Database {
    private static $instance = null;
    private $pdo;

    private function __construct() {
        $this->connect();
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function connect() {
        try {
            // USBWEBSERVER CREDENTIALS
            $dsn = "mysql:host=localhost;dbname=ecommerce_db;charset=utf8mb4";
            $this->pdo = new PDO($dsn, 'root', '', [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]);
        } catch (PDOException $e) {
            // Log error but return JSON for API
            error_log("Database connection failed: " . $e->getMessage());
            header('Content-Type: application/json');
            echo json_encode([
                'success' => false,
                'message' => 'Database connection failed. Please check if MySQL is running in USBWebserver.'
            ]);
            exit();
        }
    }

    public function getConnection() {
        return $this->pdo;
    }

    public function testConnection() {
        try {
            $stmt = $this->pdo->query("SELECT 1");
            return true;
        } catch (PDOException $e) {
            return false;
        }
    }

    public function query($sql, $params = []) {
        try {
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute($params);
            return $stmt;
        } catch (PDOException $e) {
            error_log("Query failed: " . $e->getMessage() . " - SQL: " . $sql);
            throw new Exception("Database query failed: " . $e->getMessage());
        }
    }

    public function fetchAll($sql, $params = []) {
        try {
            $stmt = $this->query($sql, $params);
            return $stmt->fetchAll();
        } catch (Exception $e) {
            error_log("FetchAll error: " . $e->getMessage());
            return [];
        }
    }

    public function fetch($sql, $params = []) {
        try {
            $stmt = $this->query($sql, $params);
            return $stmt->fetch();
        } catch (Exception $e) {
            error_log("Fetch error: " . $e->getMessage());
            return null;
        }
    }

    public function execute($sql, $params = []) {
        try {
            $stmt = $this->query($sql, $params);
            return $stmt->rowCount();
        } catch (Exception $e) {
            error_log("Execute error: " . $e->getMessage());
            return 0;
        }
    }

    public function insert($sql, $params = []) {
        try {
            $stmt = $this->query($sql, $params);
            return $this->pdo->lastInsertId();
        } catch (Exception $e) {
            error_log("Insert error: " . $e->getMessage());
            return 0;
        }
    }

    // Prevent cloning
    private function __clone() {}
    public function __wakeup() {}
}
?>