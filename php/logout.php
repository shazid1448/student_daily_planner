<?php
require_once 'db.php';
session_unset();
session_destroy();
header('Location: ../html/index.html');
exit();
?>
