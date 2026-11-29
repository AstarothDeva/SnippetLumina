
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':

        $stmt = db()->query(
            "SELECT tag_id, name
             FROM tags
             ORDER BY name ASC"
        );

        $tags = $stmt->fetchAll();

        json_out([
            'count' => count($tags),
            'tags' => $tags
        ]);

        break;

    case 'POST':

        require_admin();

        $data = json_in();
        $name = trim($data['name'] ?? '');

        if ($name === '') {
            json_out(['error' => 'Tag name is required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT tag_id FROM tags WHERE name = ?"
        );
        $stmt->execute([$name]);

        if ($stmt->fetch()) {
            json_out(['error' => 'Tag already exists'], 409);
        }

        $stmt = db()->prepare(
            "INSERT INTO tags (name) VALUES (?)"
        );
        $stmt->execute([$name]);

        json_out([
            'message' => 'Tag created successfully',
            'tag_id' => (int) db()->lastInsertId()
        ], 201);

        break;

    case 'PUT':

        require_admin();

        $tag_id = (int) ($_GET['id'] ?? 0);
        $data = json_in();
        $name = trim($data['name'] ?? '');

        if ($tag_id <= 0 || $name === '') {
            json_out(['error' => 'Valid tag ID and name are required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT tag_id FROM tags WHERE tag_id = ?"
        );
        $stmt->execute([$tag_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Tag not found'], 404);
        }

        $stmt = db()->prepare(
            "SELECT tag_id FROM tags
             WHERE name = ? AND tag_id != ?"
        );
        $stmt->execute([$name, $tag_id]);

        if ($stmt->fetch()) {
            json_out(['error' => 'Tag name already exists'], 409);
        }

        $stmt = db()->prepare(
            "UPDATE tags SET name = ? WHERE tag_id = ?"
        );
        $stmt->execute([$name, $tag_id]);

        json_out(['message' => 'Tag updated successfully']);

        break;

    case 'DELETE':

        require_admin();

        $tag_id = (int) ($_GET['id'] ?? 0);

        if ($tag_id <= 0) {
            json_out(['error' => 'Valid tag ID is required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT tag_id FROM tags WHERE tag_id = ?"
        );
        $stmt->execute([$tag_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Tag not found'], 404);
        }

        $stmt = db()->prepare(
            "DELETE FROM tags WHERE tag_id = ?"
        );
        $stmt->execute([$tag_id]);

        json_out(['message' => 'Tag deleted successfully']);

        break;

    default:

        json_out(['error' => 'Method not allowed'], 405);
}
