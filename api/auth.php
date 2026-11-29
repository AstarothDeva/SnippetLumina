<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_in();

    $username = trim($data['username'] ?? '');
    $password = $data['password'] ?? '';

    if ($username === '' || $password === '') {
        json_out(['error' => 'Username and password are required'], 400);
    }

    $stmt = db()->prepare(
        "SELECT user_id, username, email, password, role
         FROM users
         WHERE username = ?"
    );

    $stmt->execute([$username]);

    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        json_out(['error' => 'Invalid username or password'], 401);
    }

    session_start();

    $_SESSION['user_id'] = $user['user_id'];

    json_out([
        'message' => 'Login successful',
        'user' => [
            'user_id' => $user['user_id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'role' => $user['role']
        ]
    ]);
}

if ($method === 'GET') {
    $user = get_user();

    json_out([
        'user' => $user
    ]);
}

if ($method === 'DELETE') {
    session_start();

    $_SESSION = [];

    session_destroy();

    json_out([
        'message' => 'Logout successful'
    ]);
}

json_out([
    'error' => 'Method not allowed'
], 405);
