<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../html/register.html');
    exit();
}

$name     = trim($_POST['name'] ?? '');
$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$confirm  = $_POST['confirm_password'] ?? '';
$class    = trim($_POST['class'] ?? '');
$phone    = trim($_POST['phone'] ?? '');

if ($name === '' || $email === '' || $password === '' || $confirm === '') {
    header('Location: ../html/register.html?error=' . urlencode('Please fill all required fields.'));
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    header('Location: ../html/register.html?error=' . urlencode('Invalid email format.'));
    exit();
}

if ($password !== $confirm) {
    header('Location: ../html/register.html?error=' . urlencode('Passwords do not match.'));
    exit();
}

$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    $stmt->close();
    header('Location: ../html/register.html?error=' . urlencode('Email already registered.'));
    exit();
}
$stmt->close();

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (name, email, password, class, phone) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $name, $email, $hash, $class, $phone);

if ($stmt->execute()) {
    header('Location: ../html/index.html?success=' . urlencode('Registration successful. Please login.'));
} else {
    header('Location: ../html/register.html?error=' . urlencode('Error: ' . $conn->error));
}
$stmt->close();
exit();
?>
