<?php
require_once 'db.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.html');
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $day     = trim($_POST['day'] ?? '');
    $subject = trim($_POST['subject'] ?? '');
    $teacher = trim($_POST['teacher'] ?? '');
    $time    = trim($_POST['time'] ?? '');
    $room    = trim($_POST['room'] ?? '');

    if ($day !== '' && $subject !== '' && $time !== '') {
        $stmt = $conn->prepare(
            "INSERT INTO routine (user_id, day, subject, teacher, time, room)
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        $stmt->bind_param(
            "isssss",
            $_SESSION['user_id'],
            $day,
            $subject,
            $teacher,
            $time,
            $room
        );
        $stmt->execute();
        $stmt->close();
    }
}

header('Location: routine.html');
exit();
?>
