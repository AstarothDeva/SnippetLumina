
<?php

require_once __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':

        $user = require_login();

        if ($user['role'] === 'admin') {

            $stmt = db()->query(
                "SELECT r.report_id, r.user_id, u.username,
                        r.snippet_id, s.title, s.code, s.visibility,
                        l.name AS language, r.reason, r.status
                FROM reports r
                JOIN users u ON r.user_id = u.user_id
                JOIN snippets s ON r.snippet_id = s.snippet_id
                LEFT JOIN languages l ON s.language_id = l.language_id
                ORDER BY r.report_id DESC"
            );

        } else {

            $stmt = db()->prepare(
                "SELECT r.report_id, r.snippet_id, s.title,
                        r.reason, r.status
                 FROM reports r
                 JOIN snippets s ON r.snippet_id = s.snippet_id
                 WHERE r.user_id = ?
                 ORDER BY r.report_id DESC"
            );

            $stmt->execute([$user['user_id']]);
        }

        $reports = $stmt->fetchAll();

        json_out([
            'count' => count($reports),
            'reports' => $reports
        ]);

        break;

    case 'POST':

        $user = require_login();
        $data = json_in();

        $snippet_id = (int) ($data['snippet_id'] ?? 0);
        $reason = trim($data['reason'] ?? '');

        if ($snippet_id <= 0 || $reason === '') {
            json_out([
                'error' => 'Valid snippet ID and reason are required'
            ], 400);
        }

        if (strlen($reason) > 255) {
            json_out([
                'error' => 'Reason must not exceed 255 characters'
            ], 400);
        }

        $stmt = db()->prepare(
            "SELECT snippet_id FROM snippets WHERE snippet_id = ?"
        );
        $stmt->execute([$snippet_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Snippet not found'], 404);
        }

        $stmt = db()->prepare(
            "INSERT INTO reports (user_id, snippet_id, reason)
             VALUES (?, ?, ?)"
        );

        $stmt->execute([
            $user['user_id'],
            $snippet_id,
            $reason
        ]);

        json_out([
            'message' => 'Report submitted successfully',
            'report_id' => (int) db()->lastInsertId()
        ], 201);

        break;

    case 'PUT':

        require_admin();

        $report_id = (int) ($_GET['id'] ?? 0);
        $data = json_in();
        $status = $data['status'] ?? '';

        if ($report_id <= 0) {
            json_out(['error' => 'Valid report ID is required'], 400);
        }

        $allowed_statuses = ['pending', 'reviewed', 'dismissed'];

        if (!in_array($status, $allowed_statuses, true)) {
            json_out(['error' => 'Invalid report status'], 400);
        }

        $stmt = db()->prepare(
            "SELECT report_id FROM reports WHERE report_id = ?"
        );
        $stmt->execute([$report_id]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Report not found'], 404);
        }

        $stmt = db()->prepare(
            "UPDATE reports SET status = ? WHERE report_id = ?"
        );

        $stmt->execute([$status, $report_id]);

        json_out(['message' => 'Report status updated successfully']);

        break;

    case 'DELETE':

        require_admin();

        $report_id = (int) ($_GET['id'] ?? 0);

        if ($report_id <= 0) {
            json_out(['error' => 'Valid report ID is required'], 400);
        }

        $stmt = db()->prepare(
            "DELETE FROM reports WHERE report_id = ?"
        );

        $stmt->execute([$report_id]);

        if ($stmt->rowCount() === 0) {
            json_out(['error' => 'Report not found'], 404);
        }

        json_out(['message' => 'Report deleted successfully']);

        break;

    default:

        json_out(['error' => 'Method not allowed'], 405);
}
