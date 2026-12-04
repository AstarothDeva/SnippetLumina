
<?php

require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':

        $user = require_login();

        $stmt = db()->prepare(
            "SELECT s.star_id, s.snippet_id, sn.title
             FROM stars s
             JOIN snippets sn ON s.snippet_id = sn.snippet_id
             WHERE s.user_id = ?
             ORDER BY s.star_id DESC"
        );

        $stmt->execute([$user['user_id']]);

        $stars = $stmt->fetchAll();

        json_out([
            'count' => count($stars),
            'stars' => $stars
        ]);

        break;

    case 'POST':

        $user = require_login();
        $data = json_in();

        $snippet_id = (int) ($data['snippet_id'] ?? 0);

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

        if (!can_view_snippet($user, $snippet)) {
            json_out(['error' => 'You cannot star this snippet'], 403);
        }

        if (has_user_starred((int) $user['user_id'], $snippet_id)) {
            json_out(['error' => 'You have already starred this snippet'], 409);
        }

        $stmt = db()->prepare(
            "INSERT INTO stars (user_id, snippet_id)
             VALUES (?, ?)"
        );

        $stmt->execute([$user['user_id'], $snippet_id]);

        json_out([
            'message' => 'Snippet starred successfully',
            'star_id' => (int) db()->lastInsertId()
        ], 201);

        break;

    case 'DELETE':

        $user = require_login();

        $snippet_id = (int) ($_GET['snippet_id'] ?? 0);

        if ($snippet_id <= 0) {
            json_out(['error' => 'Valid snippet ID is required'], 400);
        }

        $stmt = db()->prepare(
            "DELETE FROM stars
             WHERE user_id = ? AND snippet_id = ?"
        );

        $stmt->execute([$user['user_id'], $snippet_id]);

        if ($stmt->rowCount() === 0) {
            json_out(['error' => 'Star not found'], 404);
        }

        json_out(['message' => 'Star removed successfully']);

        break;

    default:

        json_out(['error' => 'Method not allowed'], 405);
}
