<?php
require_once 'db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo "Not authorized";
    exit();
}

$user_id = $_SESSION['user_id'];

$stmt = $conn->prepare(
    "SELECT id, title, content, created_at
     FROM notes
     WHERE user_id = ?
     ORDER BY created_at DESC"
);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
?>

<?php if ($result->num_rows === 0): ?>
    <p>No notes yet. Start by creating one above.</p>
<?php else: ?>
    <div class="grid notes-grid">
        <?php while ($row = $result->fetch_assoc()): ?>
            <article class="card note-card">
                <h3><?php echo htmlspecialchars($row['title'] ?: 'Untitled'); ?></h3>
                <p><?php echo nl2br(htmlspecialchars($row['content'])); ?></p>
                <small><?php echo htmlspecialchars($row['created_at']); ?></small><br>
                <a class="btn small danger"
                   href="php/delete_note.php?id=<?php echo $row['id']; ?>"
                   onclick="return confirm('Delete this note?');">
                    Delete
                </a>
            </article>
        <?php endwhile; ?>
    </div>
<?php endif; ?>

<?php
$stmt->close();
?>
