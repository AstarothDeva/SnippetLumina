
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    
    case 'GET':

        $stmt = db()->query(
            "SELECT language_id, name
            FROM languages
            ORDER BY name ASC"
        );

        $languages = $stmt->fetchAll();

        json_out([
            'count' => count($languages),
            'languages' => $languages
        ]);

        break;


    case 'POST':

        $user = require_admin();
        $data = json_in();

        $name = trim($data['name'] ?? '');

        if ($name === '') {
            json_out(['error' => 'Language name is required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT language_id FROM languages WHERE name = ?"
        );
        $stmt->execute([$name]);

        if ($stmt->fetch()) {
            json_out(['error' => 'Language already exists'], 409);
        }

        $stmt = db()->prepare(
            "INSERT INTO languages (name) VALUES (?)"
        );
        $stmt->execute([$name]);

        json_out([
            'message' => 'Language created successfully',
            'language_id' => (int) db()->lastInsertId()
        ], 201);

        break;

    case 'PUT':

        require_admin();

        $language_id = (int) ($_GET['id'] ?? 0);
        $data = json_in();
        $name = trim($data['name'] ?? '');

        if ($language_id <= 0 || $name === '') {
            json_out(['error' => 'Valid ID and language name are required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT language_id FROM languages WHERE language_id = ?"
        );
        $stmt->execute([$language_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Language not found'], 404);
        }

        $stmt = db()->prepare(
            "SELECT language_id FROM languages
             WHERE name = ? AND language_id != ?"
        );
        $stmt->execute([$name, $language_id]);

        if ($stmt->fetch()) {
            json_out(['error' => 'Language name already exists'], 409);
        }

        $stmt = db()->prepare(
            "UPDATE languages SET name = ? WHERE language_id = ?"
        );
        $stmt->execute([$name, $language_id]);

        json_out([
            'message' => 'Language updated successfully'
        ]);

        break;

    case 'DELETE':

        require_admin();

        $language_id = (int) ($_GET['id'] ?? 0);

        if ($language_id <= 0) {
            json_out(['error' => 'Valid language ID is required'], 400);
        }

        $stmt = db()->prepare(
            "SELECT language_id FROM languages WHERE language_id = ?"
        );
        $stmt->execute([$language_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Language not found'], 404);
        }

        $stmt = db()->prepare(
            "SELECT snippet_id FROM snippets WHERE language_id = ? LIMIT 1"
        );
        $stmt->execute([$language_id]);

        if ($stmt->fetch()) {
            json_out([
                'error' => 'Cannot delete a language currently used by snippets'
            ], 409);
        }

        $stmt = db()->prepare(
            "DELETE FROM languages WHERE language_id = ?"
        );
        $stmt->execute([$language_id]);

        json_out([
            'message' => 'Language deleted successfully'
        ]);

        break;

    default:

        json_out(['error' => 'Method not allowed'], 405);
}
