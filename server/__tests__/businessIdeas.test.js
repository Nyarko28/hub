const request = require('supertest')
const app = require('../index')
const knex = require('../config/database')

describe('Business Ideas Routes', () => {
  let authToken
  let userId

  beforeEach(async () => {
    // Clean up database
    await knex('business_ideas').del()
    await knex('users').del()

    // Create a test user and get token
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'entrepreneur'
    }

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData)

    authToken = registerResponse.body.token
    userId = registerResponse.body.user.id
  })

  afterAll(async () => {
    await knex.destroy()
  })

  describe('POST /api/business-ideas', () => {
    test('should create a new business idea', async () => {
      const ideaData = {
        title: 'Test Business Idea',
        description: 'This is a test business idea',
        category: 'technology',
        funding_goal: 50000,
        business_plan: 'Detailed business plan here'
      }

      const response = await request(app)
        .post('/api/business-ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send(ideaData)
        .expect(201)

      expect(response.body).toHaveProperty('idea')
      expect(response.body.idea.title).toBe(ideaData.title)
      expect(response.body.idea.description).toBe(ideaData.description)
      expect(response.body.idea.user_id).toBe(userId)
    })

    test('should not create business idea without authentication', async () => {
      const ideaData = {
        title: 'Test Business Idea',
        description: 'This is a test business idea',
        category: 'technology',
        funding_goal: 50000
      }

      const response = await request(app)
        .post('/api/business-ideas')
        .send(ideaData)
        .expect(401)

      expect(response.body).toHaveProperty('error')
    })

    test('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/business-ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400)

      expect(response.body).toHaveProperty('error')
    })
  })

  describe('GET /api/business-ideas', () => {
    beforeEach(async () => {
      // Create test business ideas
      const ideas = [
        {
          title: 'Idea 1',
          description: 'Description 1',
          category: 'technology',
          funding_goal: 50000,
          user_id: userId
        },
        {
          title: 'Idea 2',
          description: 'Description 2',
          category: 'agriculture',
          funding_goal: 75000,
          user_id: userId
        }
      ]

      for (const idea of ideas) {
        await knex('business_ideas').insert(idea)
      }
    })

    test('should get all business ideas', async () => {
      const response = await request(app)
        .get('/api/business-ideas')
        .expect(200)

      expect(response.body).toHaveProperty('ideas')
      expect(response.body.ideas).toHaveLength(2)
    })

    test('should filter business ideas by category', async () => {
      const response = await request(app)
        .get('/api/business-ideas?category=technology')
        .expect(200)

      expect(response.body.ideas).toHaveLength(1)
      expect(response.body.ideas[0].category).toBe('technology')
    })

    test('should search business ideas by title', async () => {
      const response = await request(app)
        .get('/api/business-ideas?search=Idea 1')
        .expect(200)

      expect(response.body.ideas).toHaveLength(1)
      expect(response.body.ideas[0].title).toBe('Idea 1')
    })
  })

  describe('GET /api/business-ideas/:id', () => {
    let ideaId

    beforeEach(async () => {
      const ideaData = {
        title: 'Test Idea',
        description: 'Test Description',
        category: 'technology',
        funding_goal: 50000,
        user_id: userId
      }

      const [id] = await knex('business_ideas').insert(ideaData).returning('id')
      ideaId = id
    })

    test('should get a specific business idea', async () => {
      const response = await request(app)
        .get(`/api/business-ideas/${ideaId}`)
        .expect(200)

      expect(response.body).toHaveProperty('idea')
      expect(response.body.idea.title).toBe('Test Idea')
    })

    test('should return 404 for non-existent idea', async () => {
      const response = await request(app)
        .get('/api/business-ideas/999999')
        .expect(404)

      expect(response.body).toHaveProperty('error')
    })
  })

  describe('PUT /api/business-ideas/:id', () => {
    let ideaId

    beforeEach(async () => {
      const ideaData = {
        title: 'Test Idea',
        description: 'Test Description',
        category: 'technology',
        funding_goal: 50000,
        user_id: userId
      }

      const [id] = await knex('business_ideas').insert(ideaData).returning('id')
      ideaId = id
    })

    test('should update business idea', async () => {
      const updateData = {
        title: 'Updated Idea',
        description: 'Updated Description'
      }

      const response = await request(app)
        .put(`/api/business-ideas/${ideaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200)

      expect(response.body.idea.title).toBe('Updated Idea')
      expect(response.body.idea.description).toBe('Updated Description')
    })

    test('should not update business idea without authentication', async () => {
      const updateData = {
        title: 'Updated Idea'
      }

      const response = await request(app)
        .put(`/api/business-ideas/${ideaId}`)
        .send(updateData)
        .expect(401)

      expect(response.body).toHaveProperty('error')
    })
  })

  describe('DELETE /api/business-ideas/:id', () => {
    let ideaId

    beforeEach(async () => {
      const ideaData = {
        title: 'Test Idea',
        description: 'Test Description',
        category: 'technology',
        funding_goal: 50000,
        user_id: userId
      }

      const [id] = await knex('business_ideas').insert(ideaData).returning('id')
      ideaId = id
    })

    test('should delete business idea', async () => {
      const response = await request(app)
        .delete(`/api/business-ideas/${ideaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(response.body).toHaveProperty('message')
    })

    test('should not delete business idea without authentication', async () => {
      const response = await request(app)
        .delete(`/api/business-ideas/${ideaId}`)
        .expect(401)

      expect(response.body).toHaveProperty('error')
    })
  })
})
