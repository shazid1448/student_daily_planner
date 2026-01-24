<?php
require_once 'db.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.html');
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name   = trim($_POST['name'] ?? '');
    $course = trim($_POST['course'] ?? '');
    $phone  = trim($_POST['phone'] ?? '');

    if ($name !== '') {
        $stmt = $conn->prepare(
            "INSERT INTO teachers (user_id, name, course, phone) VALUES (?, ?, ?, ?)"
        );
        $stmt->bind_param("isss", $_SESSION['user_id'], $name, $course, $phone);
        $stmt->execute();
        $stmt->close();
    }
}

header('Location: teachers.html');
exit();
?>
