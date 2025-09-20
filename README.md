# Business Startup Hub

A comprehensive platform for entrepreneurs, investors, and volunteers to connect, share business ideas, and secure funding.

## Features

### 🚀 Core Features
- **User Authentication & Verification**: Secure JWT-based authentication with email verification
- **Multi-Role System**: Entrepreneurs, Investors, Volunteers, and Admin roles
- **Business Idea Management**: Submit, browse, and manage business ideas
- **Funding System**: Secure payment processing with Stripe integration
- **Wallet System**: Digital wallet for managing funds
- **Admin Panel**: Comprehensive platform management
- **Responsive Design**: Modern UI/UX that works on all devices

### 👥 User Roles
- **Entrepreneurs**: Submit business ideas, apply for funding, connect with mentors
- **Investors/Donors**: Browse ideas, invest in promising projects
- **Volunteers**: Offer mentorship and support to entrepreneurs
- **Admin**: Manage users, approve ideas, oversee platform operations

### 💳 Payment Features
- Stripe integration for secure payments
- Digital wallet system
- Investment tracking
- Withdrawal processing
- Transaction history

## Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation
- **React Hook Form** for form handling
- **Axios** for API calls
- **React Query** for data fetching

### Backend
- **Node.js** with Express
- **PostgreSQL** database
- **Knex.js** for database queries
- **JWT** for authentication
- **Stripe** for payments
- **Nodemailer** for email services
- **Bcrypt** for password hashing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd business-startup-hub
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp server/env.example server/.env
   
   # Edit the .env file with your configuration
   nano server/.env
   ```

4. **Configure your environment variables**
   ```env
   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=business_startup_hub
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   
   # JWT
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   
   # Email (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   
   # Stripe
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   
   # Client URL
   CLIENT_URL=http://localhost:3000
   ```

5. **Set up the database**
   ```bash
   # Create the database
   createdb business_startup_hub
   
   # Run migrations
   cd server
   npm run migrate
   
   # (Optional) Seed the database
   npm run seed
   ```

6. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately
   npm run server  # Backend on port 5000
   npm run client  # Frontend on port 3000
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## Project Structure

```
business-startup-hub/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   ├── public/             # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── middleware/         # Express middleware
│   ├── migrations/         # Database migrations
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Verify email address
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Business Ideas
- `GET /api/business-ideas` - Get all business ideas
- `GET /api/business-ideas/:id` - Get specific business idea
- `POST /api/business-ideas` - Create business idea
- `PUT /api/business-ideas/:id` - Update business idea
- `DELETE /api/business-ideas/:id` - Delete business idea
- `POST /api/business-ideas/:id/like` - Like/unlike idea
- `POST /api/business-ideas/:id/rate` - Rate business idea

### Payments
- `GET /api/payments/wallet` - Get user wallet
- `GET /api/payments/transactions` - Get transaction history
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/confirm` - Confirm payment
- `POST /api/payments/withdraw` - Withdraw funds

### Admin
- `GET /api/admin/dashboard` - Get admin dashboard
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/ideas` - Get all business ideas
- `PUT /api/admin/ideas/:id/approve` - Approve business idea
- `PUT /api/admin/ideas/:id/reject` - Reject business idea

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts and profiles
- `business_ideas` - Business idea submissions
- `wallets` - User digital wallets
- `transactions` - Payment transactions
- `idea_investments` - Investment records
- `volunteer_applications` - Volunteer applications
- `notifications` - User notifications

## Development

### Running Tests
```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

### Database Migrations
```bash
cd server
npm run migrate        # Run migrations
npm run migrate:rollback  # Rollback last migration
```

### Code Linting
```bash
# Frontend
cd client
npm run lint

# Backend (if configured)
cd server
npm run lint
```

## Deployment

### Environment Setup
1. Set up production database
2. Configure environment variables
3. Set up email service (SendGrid, AWS SES, etc.)
4. Configure Stripe for production
5. Set up file storage (AWS S3, Cloudinary, etc.)

### Build for Production
```bash
# Build frontend
cd client
npm run build

# Start production server
cd server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] AI-powered idea recommendations
- [ ] Video pitch submissions
- [ ] Multi-language support
- [ ] Advanced payment options (crypto, mobile money)
- [ ] Real-time chat system
- [ ] Advanced reporting and analytics
