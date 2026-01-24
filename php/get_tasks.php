<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo "Not authorized";
    exit();
}
$user_id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT id, title, due_date, status FROM tasks WHERE user_id = ? ORDER BY status ASC, due_date ASC");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
?>
<table class="table">
    <thead>
    <tr>
        <th>Task</th>
        <th>Due date</th>
        <th>Status</th>
        <th>Action</th>
    </tr>
    </thead>
    <tbody>
<?php if ($result->num_rows === 0): ?>
    <tr><td colspan="4">No tasks yet.</td></tr>
<?php else: ?>
    <?php while ($row = $result->fetch_assoc()): ?>
        <tr class="<?php echo $row['status'] === 'done' ? 'row-done' : ''; ?>">
            <td><?php echo htmlspecialchars($row['title']); ?></td>
            <td><?php echo htmlspecialchars($row['due_date']); ?></td>
            <td><?php echo htmlspecialchars(ucfirst($row['status'])); ?></td>
            <td>
                <?php if ($row['status'] !== 'done'): ?>
                    <a class="btn small" href="../php/complete_task.php?id=<?php echo $row['id']; ?>">Mark done</a>
                <?php endif; ?>
                <a class="btn small danger" href="../php/delete_task.php?id=<?php echo $row['id']; ?>" onclick="return confirm('Delete this task?');">Delete</a>
            </td>
        </tr>
    <?php endwhile; ?>
<?php endif; ?>
    </tbody>
</table>
<?php
$stmt->close();
?>
