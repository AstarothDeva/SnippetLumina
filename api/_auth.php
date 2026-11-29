<?php
require_once __DIR__ . '/_db.php';

function get_user(): ?array{
    if (session_status() === PHP_SESSION_NONE){
        session_start();
    }

    if (!isset($_SESSION['user_id'])){
        return null;
    } 

    $stmt = db()->prepare(
        "SELECT user_id, username, email, role
        FROM users
        WHERE user_id = ?"
    );

    $stmt->execute([$_SESSION['user_id']]);

    return $stmt->fetch() ?: null;
}

function require_login(): array {
    $user = get_user();

    if(!$user){
        json_out(['error'=>'Login required'],401);
    }

    return $user;
}

function require_admin(): array {
    $user = require_login();

    if($user['role'] !== 'admin'){
        json_out(['error'=>'Admin access required'],403);
    }

    return $user;
}
