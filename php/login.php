<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../html/index.html');
    exit();
}

$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') {
    header('Location: ../html/index.html?error=' . urlencode('Please enter email and password.'));
    exit();
}

$stmt = $conn->prepare("SELECT id, name, password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->bind_result($id, $name, $hash);

if ($stmt->fetch() && password_verify($password, $hash)) {
    $_SESSION['user_id'] = $id;
    $_SESSION['name']    = $name;
    $stmt->close();
    header('Location: ../html/dashboard.html');
    exit();
}
$stmt->close();
header('Location: ../html/index.html?error=' . urlencode('Invalid email or password.'));
exit();
?>
