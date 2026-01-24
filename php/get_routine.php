<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo "Not authorized";
    exit();
}
$user_id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT id, day, subject, teacher, time, room FROM routine WHERE user_id = ? ORDER BY 
    FIELD(day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), time ASC");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
?>
<table class="table">
    <thead>
    <tr>
        <th>Day</th>
        <th>Time</th>
        <th>Subject</th>
        <th>Teacher</th>
        <th>Room</th>
        <th>Action</th>
    </tr>
    </thead>
    <tbody>
<?php if ($result->num_rows === 0): ?>
    <tr><td colspan="6">No classes added yet.</td></tr>
<?php else: ?>
    <?php while ($row = $result->fetch_assoc()): ?>
        <tr>
            <td><?php echo htmlspecialchars($row['day']); ?></td>
            <td><?php echo htmlspecialchars($row['time']); ?></td>
            <td><?php echo htmlspecialchars($row['subject']); ?></td>
            <td><?php echo htmlspecialchars($row['teacher']); ?></td>
            <td><?php echo htmlspecialchars($row['room']); ?></td>
            <td><a class="btn small danger" href="../php/delete_routine.php?id=<?php echo $row['id']; ?>" onclick="return confirm('Delete this class?');">Delete</a></td>
        </tr>
    <?php endwhile; ?>
<?php endif; ?>
    </tbody>
</table>
<?php
$stmt->close();
?>
