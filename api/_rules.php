<?php
require_once __DIR__ . '/_auth.php';

function can_manage_snippet(array $user, array $snippet): bool{
    if($user['role'] === 'admin'){
        return true;
    }

    return (int) $user['user_id'] === (int) $snippet['user_id'];
}


function can_view_snippet(?array $user, array $snippet, ?string $token = null): bool{
    if($snippet['visibility'] === 'public'){
        return true;
    }

    if($user &&  (int) $user['user_id'] === (int) $snippet['user_id']){
        return true;
    }

    if($snippet['visibility'] === 'shared'){
        return has_valid_share_token($snippet, $token);
    }

    return false;
}


function has_valid_share_token(array $snippet, ?string $token): bool {
    if ($snippet['visibility'] !== 'shared') {
        return false;
    }

    if (!$token || !$snippet['share_token']) {
        return false;
    }

    return hash_equals($snippet['share_token'], $token);
}


function has_user_starred(int $user_id, int $snippet_id): bool {
    $stmt = db()->prepare(
        "SELECT star_id
         FROM stars
         WHERE user_id = ? AND snippet_id = ?"
    );

    $stmt->execute([$user_id, $snippet_id]);

    return (bool) $stmt->fetch();
}