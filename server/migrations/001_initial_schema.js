exports.up = function(knex) {
  return knex.schema
    .createTable('users', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.string('email').unique().notNullable()
      table.string('password_hash')
      table.string('first_name').notNullable()
      table.string('last_name').notNullable()
      table.string('phone')
      table.date('date_of_birth')
      table.enum('role', ['entrepreneur', 'investor', 'volunteer', 'admin']).notNullable()
      table.enum('status', ['pending', 'active', 'suspended', 'banned']).defaultTo('pending')
      table.boolean('email_verified').defaultTo(false)
      table.string('email_verification_token')
      table.timestamp('email_verification_expires')
      table.string('password_reset_token')
      table.timestamp('password_reset_expires')
      table.string('two_factor_secret')
      table.boolean('two_factor_enabled').defaultTo(false)
      table.string('profile_image_url')
      table.text('bio')
      table.string('location')
      table.string('website')
      table.json('social_links')
      table.json('preferences')
      table.timestamp('last_login')
      table.timestamps(true, true)
      
      table.index(['email'])
      table.index(['role'])
      table.index(['status'])
    })
    
    .createTable('business_ideas', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE')
      table.string('title').notNullable()
      table.text('description').notNullable()
      table.text('problem_statement')
      table.text('solution')
      table.text('target_market')
      table.text('business_model')
      table.decimal('funding_goal', 15, 2).notNullable()
      table.decimal('funding_received', 15, 2).defaultTo(0)
      table.enum('category', [
        'technology', 'agriculture', 'e-commerce', 'healthcare', 
        'education', 'finance', 'manufacturing', 'services', 
        'food_beverage', 'fashion', 'real_estate', 'transportation', 'other'
      ]).notNullable()
      table.enum('status', ['draft', 'pending', 'approved', 'rejected', 'funded', 'completed']).defaultTo('draft')
      table.string('location')
      table.json('images')
      table.json('documents')
      table.json('tags')
      table.integer('views').defaultTo(0)
      table.integer('likes').defaultTo(0)
      table.decimal('rating', 3, 2).defaultTo(0)
      table.integer('rating_count').defaultTo(0)
      table.timestamp('approved_at')
      table.uuid('approved_by').references('id').inTable('users')
      table.timestamps(true, true)
      
      table.index(['user_id'])
      table.index(['category'])
      table.index(['status'])
      table.index(['funding_goal'])
      table.index(['created_at'])
    })
    
    .createTable('funding_applications', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE')
      table.uuid('business_idea_id').references('id').inTable('business_ideas').onDelete('CASCADE')
      table.decimal('amount_requested', 15, 2).notNullable()
      table.text('purpose')
      table.text('repayment_plan')
      table.enum('status', ['pending', 'under_review', 'approved', 'rejected', 'disbursed']).defaultTo('pending')
      table.text('admin_notes')
      table.uuid('reviewed_by').references('id').inTable('users')
      table.timestamp('reviewed_at')
      table.timestamps(true, true)
      
      table.index(['user_id'])
      table.index(['business_idea_id'])
      table.index(['status'])
    })
    
    .createTable('wallets', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE').unique()
      table.decimal('balance', 15, 2).defaultTo(0)
      table.string('currency', 3).defaultTo('USD')
      table.boolean('is_active').defaultTo(true)
      table.timestamps(true, true)
      
      table.index(['user_id'])
    })
    
    .createTable('transactions', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('from_wallet_id').references('id').inTable('wallets')
      table.uuid('to_wallet_id').references('id').inTable('wallets')
      table.decimal('amount', 15, 2).notNullable()
      table.string('currency', 3).defaultTo('USD')
      table.enum('type', [
        'deposit', 'withdrawal', 'transfer', 'payment', 
        'refund', 'fee', 'reward', 'funding'
      ]).notNullable()
      table.enum('status', ['pending', 'processing', 'completed', 'failed', 'cancelled']).defaultTo('pending')
      table.string('stripe_payment_intent_id')
      table.string('stripe_transfer_id')
      table.string('paystack_reference')
      table.string('paystack_transfer_id')
      table.text('description')
      table.json('metadata')
      table.timestamp('processed_at')
      table.timestamps(true, true)
      
      table.index(['from_wallet_id'])
      table.index(['to_wallet_id'])
      table.index(['type'])
      table.index(['status'])
      table.index(['created_at'])
    })
    
    .createTable('idea_investments', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('investor_id').references('id').inTable('users').onDelete('CASCADE')
      table.uuid('business_idea_id').references('id').inTable('business_ideas').onDelete('CASCADE')
      table.uuid('transaction_id').references('id').inTable('transactions')
      table.decimal('amount', 15, 2).notNullable()
      table.text('message')
      table.boolean('is_anonymous').defaultTo(false)
      table.timestamps(true, true)
      
      table.index(['investor_id'])
      table.index(['business_idea_id'])
      table.index(['transaction_id'])
    })
    
    .createTable('volunteer_applications', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('volunteer_id').references('id').inTable('users').onDelete('CASCADE')
      table.uuid('business_idea_id').references('id').inTable('business_ideas').onDelete('CASCADE')
      table.text('skills')
      table.text('experience')
      table.text('availability')
      table.text('motivation')
      table.enum('status', ['pending', 'accepted', 'rejected']).defaultTo('pending')
      table.text('response_message')
      table.timestamps(true, true)
      
      table.index(['volunteer_id'])
      table.index(['business_idea_id'])
      table.index(['status'])
    })
    
    .createTable('idea_ratings', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE')
      table.uuid('business_idea_id').references('id').inTable('business_ideas').onDelete('CASCADE')
      table.integer('rating').notNullable().checkBetween([1, 5])
      table.text('comment')
      table.timestamps(true, true)
      
      table.unique(['user_id', 'business_idea_id'])
      table.index(['business_idea_id'])
    })
    
    .createTable('notifications', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE')
      table.string('type').notNullable()
      table.string('title').notNullable()
      table.text('message').notNullable()
      table.json('data')
      table.boolean('is_read').defaultTo(false)
      table.timestamp('read_at')
      table.timestamps(true, true)
      
      table.index(['user_id'])
      table.index(['is_read'])
      table.index(['created_at'])
    })
    
    .createTable('blog_posts', table => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
      table.uuid('author_id').references('id').inTable('users').onDelete('CASCADE')
      table.string('title').notNullable()
      table.string('slug').unique().notNullable()
      table.text('excerpt')
      table.text('content').notNullable()
      table.string('featured_image_url')
      table.json('tags')
      table.enum('status', ['draft', 'published', 'archived']).defaultTo('draft')
      table.integer('views').defaultTo(0)
      table.timestamps(true, true)
      
      table.index(['author_id'])
      table.index(['status'])
      table.index(['slug'])
    })
}

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('blog_posts')
    .dropTableIfExists('notifications')
    .dropTableIfExists('idea_ratings')
    .dropTableIfExists('volunteer_applications')
    .dropTableIfExists('idea_investments')
    .dropTableIfExists('transactions')
    .dropTableIfExists('wallets')
    .dropTableIfExists('funding_applications')
    .dropTableIfExists('business_ideas')
    .dropTableIfExists('users')
}
