<?php
require_once 'db.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.html');
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title   = trim($_POST['title'] ?? '');
    $content = trim($_POST['content'] ?? '');

    if ($title !== '' || $content !== '') {
        $stmt = $conn->prepare(
            "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)"
        );
        $stmt->bind_param("iss", $_SESSION['user_id'], $title, $content);
        $stmt->execute();
        $stmt->close();
    }
}

header('Location: notes.html');
exit();
?>
