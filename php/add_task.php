<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) {
    header('Location: ../html/index.html');
    exit();
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = trim($_POST['title'] ?? '');
    $due   = trim($_POST['due_date'] ?? '');
    if ($title !== '') {
        $stmt = $conn->prepare("INSERT INTO tasks (user_id, title, due_date) VALUES (?, ?, ?)");
        $stmt->bind_param("iss", $_SESSION['user_id'], $title, $due);
        $stmt->execute();
        $stmt->close();
    }
}
header('Location: ../html/tasks.html');
exit();
?>
