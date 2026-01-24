<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) {
    header('Location: ../html/index.html');
    exit();
}
$id = (int)($_GET['id'] ?? 0);
if ($id > 0) {
    $stmt = $conn->prepare("UPDATE tasks SET status = 'done' WHERE id = ? AND user_id = ?");
    $stmt->bind_param("ii", $id, $_SESSION['user_id']);
    $stmt->execute();
    $stmt->close();
}
header('Location: ../html/tasks.html');
exit();
?>
