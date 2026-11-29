
<?php

require_once __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {

    $user = get_user();
    $token = $_GET['token'] ?? null;

    // Search and pagination settings
    $tag = trim($_GET['tag'] ?? '');
    $sort = $_GET['sort'] ?? 'newest';
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $limit = (int) ($_GET['limit'] ?? 20);

    if ($limit <= 0 || $limit > 100) {
        $limit = 20;
    }

    if (!in_array($sort, ['newest', 'stars'], true)) {
        json_out(['error' => 'Invalid sort option'], 400);
    }

    $order = $sort === 'stars'
        ? 'star_count DESC, s.created_at DESC'
        : 's.created_at DESC';

    $sql = "
        SELECT
            s.snippet_id,
            s.user_id,
            s.language_id,
            s.title,
            s.code,
            s.visibility,
            s.share_token,
            s.created_at,
            COUNT(DISTINCT st.star_id) AS star_count
        FROM snippets s
        LEFT JOIN stars st ON s.snippet_id = st.snippet_id
    ";

    $params = [];

    if ($tag !== '') {
        $sql .= "
            INNER JOIN snippet_tags stg ON s.snippet_id = stg.snippet_id
            INNER JOIN tags t ON stg.tag_id = t.tag_id
        ";
    }

    $sql .= "
        WHERE 1 = 1
    ";

    if ($tag !== '') {
        $sql .= " AND t.name = ? ";
        $params[] = $tag;
    }

    $sql .= "
        GROUP BY s.snippet_id
        ORDER BY $order
    ";

    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    $snippets = $stmt->fetchAll();

    $visible_snippets = [];

    foreach ($snippets as $snippet) {

        if (can_view_snippet($user, $snippet, $token)) {
            unset($snippet['share_token']);
            $visible_snippets[] = $snippet;
        }
    }

    // Pagination after visibility filtering
    $total = count($visible_snippets);
    $offset = ($page - 1) * $limit;

    $paginated_snippets = array_slice(
        $visible_snippets,
        $offset,
        $limit
    );

    json_out([
        'count' => count($paginated_snippets),
        'total' => $total,
        'page' => $page,
        'limit' => $limit,
        'total_pages' => (int) ceil($total / $limit),
        'snippets' => $paginated_snippets
    ]);
}


if ($method === 'POST') {

    $user = require_login();
    $data = json_in();

    $title = trim($data['title'] ?? '');
    $code = $data['code'] ?? '';
    $language_id = (int) ($data['language_id'] ?? 0);
    $visibility = $data['visibility'] ?? 'private';

    if ($title === '' || trim($code) === '' || $language_id <= 0) {
        json_out([
            'error' => 'Title, code, and language are required'
        ], 400);
    }

    $allowed_visibility = ['private', 'shared', 'public'];

    if (!in_array($visibility, $allowed_visibility, true)) {
        json_out([
            'error' => 'Invalid visibility value'
        ], 400);
    }

    $stmt = db()->prepare(
        "SELECT language_id FROM languages WHERE language_id = ?"
    );

    $stmt->execute([$language_id]);

    if (!$stmt->fetch()) {
        json_out([
            'error' => 'Selected language does not exist'
        ], 400);
    }

    $share_token = null;

    if ($visibility === 'shared') {
        $share_token = bin2hex(random_bytes(32));
    }

    $stmt = db()->prepare(
        "INSERT INTO snippets
         (user_id, language_id, title, code, visibility, share_token)
         VALUES (?, ?, ?, ?, ?, ?)"
    );

    $stmt->execute([
        $user['user_id'],
        $language_id,
        $title,
        $code,
        $visibility,
        $share_token
    ]);

    json_out([
        'message' => 'Snippet created successfully',
        'snippet_id' => (int) db()->lastInsertId(),
        'share_token' => $share_token
    ], 201);
}


if ($method === 'PUT') {

    $user = require_login();
    $snippet_id = (int) ($_GET['id'] ?? 0);

    if ($snippet_id <= 0) {
        json_out(['error' => 'Valid snippet ID is required'], 400);
    }

    $stmt = db()->prepare(
        "SELECT * FROM snippets WHERE snippet_id = ?"
    );

    $stmt->execute([$snippet_id]);
    $snippet = $stmt->fetch();

    if (!$snippet) {
        json_out(['error' => 'Snippet not found'], 404);
    }

    if (!can_manage_snippet($user, $snippet)) {
        json_out([
            'error' => 'You cannot update this snippet'
        ], 403);
    }

    $data = json_in();

    $title = trim($data['title'] ?? '');
    $code = $data['code'] ?? '';
    $language_id = (int) ($data['language_id'] ?? 0);
    $visibility = $data['visibility'] ?? 'private';

    if ($title === '' || trim($code) === '' || $language_id <= 0) {
        json_out([
            'error' => 'Title, code, and language are required'
        ], 400);
    }

    if (!in_array($visibility, ['private', 'shared', 'public'], true)) {
        json_out(['error' => 'Invalid visibility value'], 400);
    }

    $stmt = db()->prepare(
        "SELECT language_id FROM languages WHERE language_id = ?"
    );

    $stmt->execute([$language_id]);

    if (!$stmt->fetch()) {
        json_out([
            'error' => 'Selected language does not exist'
        ], 400);
    }

    $share_token = null;

    if ($visibility === 'shared') {
        $share_token = $snippet['visibility'] === 'shared'
            ? $snippet['share_token']
            : bin2hex(random_bytes(32));
    }

    $stmt = db()->prepare(
        "UPDATE snippets
         SET title = ?, code = ?, language_id = ?,
             visibility = ?, share_token = ?
         WHERE snippet_id = ?"
    );

    $stmt->execute([
        $title,
        $code,
        $language_id,
        $visibility,
        $share_token,
        $snippet_id
    ]);

    json_out([
        'message' => 'Snippet updated successfully',
        'snippet_id' => $snippet_id,
        'share_token' => $share_token
    ]);
}


if ($method === 'DELETE') {

    $user = require_login();
    $snippet_id = (int) ($_GET['id'] ?? 0);

    if ($snippet_id <= 0) {
        json_out(['error' => 'Valid snippet ID is required'], 400);
    }

    $stmt = db()->prepare(
        "SELECT * FROM snippets WHERE snippet_id = ?"
    );

    $stmt->execute([$snippet_id]);
    $snippet = $stmt->fetch();

    if (!$snippet) {
        json_out(['error' => 'Snippet not found'], 404);
    }

    if (!can_manage_snippet($user, $snippet)) {
        json_out([
            'error' => 'You cannot delete this snippet'
        ], 403);
    }

    $stmt = db()->prepare(
        "DELETE FROM snippets WHERE snippet_id = ?"
    );

    $stmt->execute([$snippet_id]);

    json_out([
        'message' => 'Snippet deleted successfully',
        'snippet_id' => $snippet_id
    ]);
}


json_out(['error' => 'Method not allowed'], 405);
