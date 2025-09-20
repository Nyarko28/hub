const express = require('express')
const { db } = require('../config/database')
const { authenticateToken } = require('../middleware/auth')
const router = express.Router()

// List topics
router.get('/topics', async (req, res) => {
  try {
    const topics = await db('forum_topics')
      .leftJoin('users', 'forum_topics.author_id', 'users.id')
      .select('forum_topics.*', 'users.first_name', 'users.last_name')
      .orderBy('forum_topics.updated_at', 'desc')
    res.json({ success: true, data: { topics } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch topics' })
  }
})

// Create topic
router.post('/topics', authenticateToken, async (req, res) => {
  try {
    const { title, description } = req.body
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' })
    const [topic] = await db('forum_topics')
      .insert({ title, description, author_id: req.user.id })
      .returning('*')
    res.status(201).json({ success: true, data: { topic } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to create topic' })
  }
})

// Get posts for a topic
router.get('/topics/:topicId/posts', async (req, res) => {
  try {
    const { topicId } = req.params
    const posts = await db('forum_posts')
      .where({ topic_id: topicId })
      .leftJoin('users', 'forum_posts.author_id', 'users.id')
      .select('forum_posts.*', 'users.first_name', 'users.last_name')
      .orderBy('forum_posts.created_at', 'asc')
    res.json({ success: true, data: { posts } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch posts' })
  }
})

// Create post
router.post('/topics/:topicId/posts', authenticateToken, async (req, res) => {
  try {
    const { topicId } = req.params
    const { content } = req.body
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' })
    const [post] = await db('forum_posts')
      .insert({ topic_id: topicId, content, author_id: req.user.id })
      .returning('*')
    await db('forum_topics').where({ id: topicId }).increment('posts_count', 1).update({ updated_at: db.fn.now() })
    res.status(201).json({ success: true, data: { post } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to create post' })
  }
})

// Get replies for a post
router.get('/posts/:postId/replies', async (req, res) => {
  try {
    const { postId } = req.params
    const replies = await db('forum_replies')
      .where({ post_id: postId })
      .leftJoin('users', 'forum_replies.author_id', 'users.id')
      .select('forum_replies.*', 'users.first_name', 'users.last_name')
      .orderBy('forum_replies.created_at', 'asc')
    res.json({ success: true, data: { replies } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch replies' })
  }
})

// Create reply
router.post('/posts/:postId/replies', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.params
    const { content } = req.body
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' })
    const [reply] = await db('forum_replies')
      .insert({ post_id: postId, content, author_id: req.user.id })
      .returning('*')
    await db('forum_posts').where({ id: postId }).increment('replies_count', 1)
    res.status(201).json({ success: true, data: { reply } })
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to create reply' })
  }
})

module.exports = router


