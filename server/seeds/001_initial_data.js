 exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('notifications').del()
  await knex('idea_ratings').del()
  await knex('volunteer_applications').del()
  await knex('idea_investments').del()
  await knex('transactions').del()
  await knex('wallets').del()
  await knex('funding_applications').del()
  await knex('business_ideas').del()
  await knex('users').del()

  // Hash the password at runtime for all users
  const bcrypt = require('bcryptjs');
  const saltRounds = 12;
  const password = 'password123';
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const users = await knex('users').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      first_name: 'John',
      last_name: 'Smith',
      email: 'john@example.com',
      password_hash: passwordHash,
      role: 'entrepreneur',
      status: 'active',
      email_verified: true,
      phone: '+1234567890',
      bio: 'Passionate entrepreneur with 5 years of experience in tech startups.',
      location: 'San Francisco, CA',
      website: 'https://johnsmith.com',
      social_links: JSON.stringify({
        linkedin: 'https://linkedin.com/in/johnsmith',
        twitter: 'https://twitter.com/johnsmith'
      }),
      created_at: new Date('2024-01-01'),
      updated_at: new Date('2024-01-01')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      first_name: 'Sarah',
      last_name: 'Johnson',
      email: 'sarah@example.com',
      password_hash: passwordHash,
      role: 'investor',
      status: 'active',
      email_verified: true,
      phone: '+1234567891',
      bio: 'Angel investor focused on sustainable technology and social impact.',
      location: 'New York, NY',
      website: 'https://sarahjohnson.com',
      social_links: JSON.stringify({
        linkedin: 'https://linkedin.com/in/sarahjohnson',
        twitter: 'https://twitter.com/sarahjohnson'
      }),
      created_at: new Date('2024-01-02'),
      updated_at: new Date('2024-01-02')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      first_name: 'Mike',
      last_name: 'Chen',
      email: 'mike@example.com',
      password_hash: passwordHash,
      role: 'volunteer',
      status: 'active',
      email_verified: true,
      phone: '+1234567892',
      bio: 'Business consultant and mentor with expertise in marketing and operations.',
      location: 'Austin, TX',
      website: 'https://mikechen.com',
      social_links: JSON.stringify({
        linkedin: 'https://linkedin.com/in/mikechen',
        twitter: 'https://twitter.com/mikechen'
      }),
      created_at: new Date('2024-01-03'),
      updated_at: new Date('2024-01-03')
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      first_name: 'Admin',
      last_name: 'User',
      email: 'admin@example.com',
      password_hash: passwordHash,
      role: 'admin',
      status: 'active',
      email_verified: true,
      phone: '+1234567893',
      bio: 'Platform administrator responsible for managing the Business Startup Hub.',
      location: 'Remote',
      created_at: new Date('2024-01-01'),
      updated_at: new Date('2024-01-01')
    }
  ]).returning('*')

  // Create wallets for users
  await knex('wallets').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      user_id: '11111111-1111-1111-1111-111111111111',
      balance: 5000.00,
      currency: 'USD',
      is_active: true,
      created_at: new Date('2024-01-01'),
      updated_at: new Date('2024-01-01')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      user_id: '22222222-2222-2222-2222-222222222222',
      balance: 50000.00,
      currency: 'USD',
      is_active: true,
      created_at: new Date('2024-01-02'),
      updated_at: new Date('2024-01-02')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      user_id: '33333333-3333-3333-3333-333333333333',
      balance: 1000.00,
      currency: 'USD',
      is_active: true,
      created_at: new Date('2024-01-03'),
      updated_at: new Date('2024-01-03')
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      user_id: '44444444-4444-4444-4444-444444444444',
      balance: 0.00,
      currency: 'USD',
      is_active: true,
      created_at: new Date('2024-01-01'),
      updated_at: new Date('2024-01-01')
    }
  ])

  // Insert sample business ideas
  const businessIdeas = await knex('business_ideas').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      user_id: '11111111-1111-1111-1111-111111111111',
      title: 'AI-Powered Crop Monitoring System',
      description: 'Revolutionary agricultural technology using AI and IoT sensors to monitor crop health, predict diseases, and optimize irrigation. Our system helps farmers increase yields by 30% while reducing water usage by 25%.',
      problem_statement: 'Farmers struggle with early detection of crop diseases and inefficient water usage, leading to reduced yields and increased costs.',
      solution: 'Our AI-powered system uses computer vision and machine learning to analyze crop images and soil data in real-time, providing actionable insights to farmers.',
      target_market: 'Small to medium-sized farms in developing countries, particularly in Africa and Asia.',
      business_model: 'SaaS subscription model with hardware sales. $50/month per farm + $200 one-time hardware cost.',
      funding_goal: 50000.00,
      funding_received: 25000.00,
      category: 'technology',
      status: 'approved',
      location: 'San Francisco, CA',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
        'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800'
      ]),
      tags: JSON.stringify(['AI', 'Agriculture', 'IoT', 'Sustainability']),
      views: 1240,
      likes: 89,
      rating: 4.8,
      rating_count: 15,
      approved_at: new Date('2024-01-15'),
      approved_by: '44444444-4444-4444-4444-444444444444',
      created_at: new Date('2024-01-10'),
      updated_at: new Date('2024-01-15')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      title: 'Sustainable Packaging Solutions',
      description: 'Eco-friendly packaging alternatives for e-commerce businesses. Our biodegradable packaging materials are made from agricultural waste and decompose within 90 days.',
      problem_statement: 'E-commerce generates massive amounts of plastic waste, with packaging being a major contributor to environmental pollution.',
      solution: 'Biodegradable packaging made from agricultural waste that provides the same protection as plastic but decomposes naturally.',
      target_market: 'E-commerce businesses, especially those focused on sustainability and eco-conscious consumers.',
      business_model: 'B2B sales with volume discounts. $0.15 per unit for orders over 10,000 units.',
      funding_goal: 30000.00,
      funding_received: 30000.00,
      category: 'e-commerce',
      status: 'funded',
      location: 'Austin, TX',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800'
      ]),
      tags: JSON.stringify(['Sustainability', 'E-commerce', 'Biodegradable', 'Packaging']),
      views: 890,
      likes: 67,
      rating: 4.9,
      rating_count: 12,
      approved_at: new Date('2024-01-12'),
      approved_by: '44444444-4444-4444-4444-444444444444',
      created_at: new Date('2024-01-08'),
      updated_at: new Date('2024-01-20')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      title: 'Mobile Health Clinic Network',
      description: 'Bringing healthcare services to underserved rural communities through a network of mobile clinics equipped with telemedicine technology.',
      problem_statement: 'Rural communities lack access to quality healthcare, leading to preventable deaths and untreated conditions.',
      solution: 'Mobile clinics with telemedicine capabilities that can reach remote areas and connect patients with specialists via video consultations.',
      target_market: 'Rural communities in developing countries, particularly in sub-Saharan Africa and South Asia.',
      business_model: 'Government contracts and insurance partnerships. $100 per patient visit covered by insurance.',
      funding_goal: 75000.00,
      funding_received: 15000.00,
      category: 'healthcare',
      status: 'approved',
      location: 'Denver, CO',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800',
        'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800'
      ]),
      tags: JSON.stringify(['Healthcare', 'Telemedicine', 'Rural', 'Mobile']),
      views: 2100,
      likes: 156,
      rating: 4.7,
      rating_count: 23,
      approved_at: new Date('2024-01-18'),
      approved_by: '44444444-4444-4444-4444-444444444444',
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-18')
    }
  ]).returning('*')

  // Insert sample transactions
  await knex('transactions').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      from_wallet_id: '22222222-2222-2222-2222-222222222222',
      to_wallet_id: '11111111-1111-1111-1111-111111111111',
      amount: 10000.00,
      currency: 'USD',
      type: 'funding',
      status: 'completed',
      description: 'Investment in AI-Powered Crop Monitoring System',
      processed_at: new Date('2024-01-16'),
      created_at: new Date('2024-01-16'),
      updated_at: new Date('2024-01-16')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      from_wallet_id: '22222222-2222-2222-2222-222222222222',
      to_wallet_id: '11111111-1111-1111-1111-111111111111',
      amount: 15000.00,
      currency: 'USD',
      type: 'funding',
      status: 'completed',
      description: 'Investment in AI-Powered Crop Monitoring System',
      processed_at: new Date('2024-01-20'),
      created_at: new Date('2024-01-20'),
      updated_at: new Date('2024-01-20')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      from_wallet_id: '22222222-2222-2222-2222-222222222222',
      to_wallet_id: '11111111-1111-1111-1111-111111111111',
      amount: 30000.00,
      currency: 'USD',
      type: 'funding',
      status: 'completed',
      description: 'Investment in Sustainable Packaging Solutions',
      processed_at: new Date('2024-01-25'),
      created_at: new Date('2024-01-25'),
      updated_at: new Date('2024-01-25')
    }
  ])

  // Insert sample idea investments
  await knex('idea_investments').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      investor_id: '22222222-2222-2222-2222-222222222222',
      business_idea_id: '11111111-1111-1111-1111-111111111111',
      transaction_id: '11111111-1111-1111-1111-111111111111',
      amount: 10000.00,
      message: 'Great idea! Looking forward to seeing this technology help farmers.',
      is_anonymous: false,
      created_at: new Date('2024-01-16'),
      updated_at: new Date('2024-01-16')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      investor_id: '22222222-2222-2222-2222-222222222222',
      business_idea_id: '11111111-1111-1111-1111-111111111111',
      transaction_id: '22222222-2222-2222-2222-222222222222',
      amount: 15000.00,
      message: 'Additional investment after seeing initial progress.',
      is_anonymous: false,
      created_at: new Date('2024-01-20'),
      updated_at: new Date('2024-01-20')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      investor_id: '22222222-2222-2222-2222-222222222222',
      business_idea_id: '22222222-2222-2222-2222-222222222222',
      transaction_id: '33333333-3333-3333-3333-333333333333',
      amount: 30000.00,
      message: 'Perfect timing for the sustainability movement!',
      is_anonymous: false,
      created_at: new Date('2024-01-25'),
      updated_at: new Date('2024-01-25')
    }
  ])

  // Insert sample volunteer applications
  await knex('volunteer_applications').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      volunteer_id: '33333333-3333-3333-3333-333333333333',
      business_idea_id: '11111111-1111-1111-1111-111111111111',
      skills: 'Marketing, Business Development, Operations',
      experience: '10+ years in tech startups, helped scale 3 companies from 0 to $10M ARR',
      availability: '5-10 hours per week',
      motivation: 'Passionate about agricultural technology and helping farmers succeed.',
      status: 'accepted',
      response_message: 'Welcome to the team! Looking forward to working with you.',
      created_at: new Date('2024-01-12'),
      updated_at: new Date('2024-01-14')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      volunteer_id: '33333333-3333-3333-3333-333333333333',
      business_idea_id: '33333333-3333-3333-3333-333333333333',
      skills: 'Healthcare Operations, Regulatory Compliance, Strategic Planning',
      experience: '15+ years in healthcare management, former hospital administrator',
      availability: '3-5 hours per week',
      motivation: 'Believe in the mission of bringing healthcare to underserved communities.',
      status: 'pending',
      created_at: new Date('2024-01-20'),
      updated_at: new Date('2024-01-20')
    }
  ])

  // Insert sample idea ratings
  await knex('idea_ratings').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      user_id: '22222222-2222-2222-2222-222222222222',
      business_idea_id: '11111111-1111-1111-1111-111111111111',
      rating: 5,
      comment: 'Excellent idea with clear market potential. The technology is innovative and addresses a real problem.',
      created_at: new Date('2024-01-16'),
      updated_at: new Date('2024-01-16')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      user_id: '33333333-3333-3333-3333-333333333333',
      business_idea_id: '11111111-1111-1111-1111-111111111111',
      rating: 4,
      comment: 'Great concept! Would love to see more details about the technical implementation.',
      created_at: new Date('2024-01-17'),
      updated_at: new Date('2024-01-17')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      user_id: '22222222-2222-2222-2222-222222222222',
      business_idea_id: '22222222-2222-2222-2222-222222222222',
      rating: 5,
      comment: 'Perfect timing for the sustainability movement. This will be huge!',
      created_at: new Date('2024-01-25'),
      updated_at: new Date('2024-01-25')
    }
  ])

  // Insert sample notifications
  await knex('notifications').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      user_id: '11111111-1111-1111-1111-111111111111',
      type: 'investment_received',
      title: 'New Investment Received',
      message: 'You received a $10,000 investment from Sarah Johnson for your AI-Powered Crop Monitoring System.',
      data: JSON.stringify({
        amount: 10000,
        investor: 'Sarah Johnson',
        idea: 'AI-Powered Crop Monitoring System'
      }),
      is_read: false,
      created_at: new Date('2024-01-16'),
      updated_at: new Date('2024-01-16')
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      user_id: '11111111-1111-1111-1111-111111111111',
      type: 'idea_approved',
      title: 'Business Idea Approved',
      message: 'Your business idea "AI-Powered Crop Monitoring System" has been approved and is now live on the platform.',
      data: JSON.stringify({
        idea: 'AI-Powered Crop Monitoring System',
        ideaId: '11111111-1111-1111-1111-111111111111'
      }),
      is_read: true,
      read_at: new Date('2024-01-15'),
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-15')
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      user_id: '33333333-3333-3333-3333-333333333333',
      type: 'volunteer_application_accepted',
      title: 'Volunteer Application Accepted',
      message: 'Your volunteer application for "AI-Powered Crop Monitoring System" has been accepted!',
      data: JSON.stringify({
        idea: 'AI-Powered Crop Monitoring System',
        ideaId: '11111111-1111-1111-1111-111111111111'
      }),
      is_read: false,
      created_at: new Date('2024-01-14'),
      updated_at: new Date('2024-01-14')
    }
  ])
}
