const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/:username', authenticateToken, (req, res) => {
  const user = db.prepare(`
    SELECT id, username, email, bio, avatar, created_at 
    FROM users WHERE username = ?
  `).get(req.params.username);

  if (!user) return res.status(404).json({ error: 'User not found' });

  const followerCount = db.prepare(
    'SELECT COUNT(*) as count FROM followers WHERE following_id = ?'
  ).get(user.id).count;

  const followingCount = db.prepare(
    'SELECT COUNT(*) as count FROM followers WHERE follower_id = ?'
  ).get(user.id).count;

  const isFollowing = db.prepare(
    'SELECT 1 FROM followers WHERE follower_id = ? AND following_id = ?'
  ).get(req.user.id, user.id);

  const posts = db.prepare(`
    SELECT p.*, 
      COUNT(DISTINCT l.id) as like_count,
      COUNT(DISTINCT c.id) as comment_count
    FROM posts p
    LEFT JOIN likes l ON p.id = l.post_id
    LEFT JOIN comments c ON p.id = c.post_id
    WHERE p.user_id = ?
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `).all(user.id);

  res.json({
    ...user,
    follower_count: followerCount,
    following_count: followingCount,
    is_following: !!isFollowing,
    posts
  });
});

router.put('/me/profile', authenticateToken, (req, res) => {
  const { bio, avatar } = req.body;
  db.prepare('UPDATE users SET bio = ?, avatar = ? WHERE id = ?')
    .run(bio || '', avatar || '', req.user.id);
  res.json({ message: 'Profile updated' });
});

router.post('/:id/follow', authenticateToken, (req, res) => {
  const followingId = parseInt(req.params.id);
  const followerId = req.user.id;

  if (followerId === followingId) {
    return res.status(400).json({ error: 'Cannot follow yourself' });
  }

  const existing = db.prepare(
    'SELECT * FROM followers WHERE follower_id = ? AND following_id = ?'
  ).get(followerId, followingId);

  if (existing) {
    db.prepare(
      'DELETE FROM followers WHERE follower_id = ? AND following_id = ?'
    ).run(followerId, followingId);
    res.json({ following: false });
  } else {
    db.prepare(
      'INSERT INTO followers (follower_id, following_id) VALUES (?, ?)'
    ).run(followerId, followingId);
    res.json({ following: true });
  }
});

module.exports = router;