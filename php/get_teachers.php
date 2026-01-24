<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo "Not authorized";
    exit();
}
$user_id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT id, name, course, phone FROM teachers WHERE user_id = ? ORDER BY name ASC");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
?>
<table class="table">
    <thead>
    <tr>
        <th>Teacher</th>
        <th>Course</th>
        <th>Phone</th>
        <th>Action</th>
    </tr>
    </thead>
    <tbody>
<?php if ($result->num_rows === 0): ?>
    <tr><td colspan="4">No teachers added yet.</td></tr>
<?php else: ?>
    <?php while ($row = $result->fetch_assoc()): ?>
        <tr>
            <td><?php echo htmlspecialchars($row['name']); ?></td>
            <td><?php echo htmlspecialchars($row['course']); ?></td>
            <td><?php echo htmlspecialchars($row['phone']); ?></td>
            <td><a class="btn small danger" href="../php/delete_teacher.php?id=<?php echo $row['id']; ?>" onclick="return confirm('Delete this teacher?');">Delete</a></td>
        </tr>
    <?php endwhile; ?>
<?php endif; ?>
    </tbody>
</table>
<?php
$stmt->close();
?>
