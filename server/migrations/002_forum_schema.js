/**
 * Forum schema: topics, posts, replies
 */

exports.up = async function(knex) {
  await knex.schema.createTable('forum_topics', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.uuid('author_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
    table.string('title', 200).notNullable()
    table.text('description')
    table.integer('posts_count').notNullable().defaultTo(0)
    table.integer('views_count').notNullable().defaultTo(0)
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now())
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('forum_posts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.uuid('topic_id').notNullable().references('id').inTable('forum_topics').onDelete('CASCADE')
    table.uuid('author_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
    table.text('content').notNullable()
    table.integer('replies_count').notNullable().defaultTo(0)
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now())
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('forum_replies', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    table.uuid('post_id').notNullable().references('id').inTable('forum_posts').onDelete('CASCADE')
    table.uuid('author_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
    table.text('content').notNullable()
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now())
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now())
  })
}

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('forum_replies')
  await knex.schema.dropTableIfExists('forum_posts')
  await knex.schema.dropTableIfExists('forum_topics')
}


