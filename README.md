# FramEasy - Tomato Supply Chain Platform

A comprehensive platform connecting farmers, consumers, and logistics providers for efficient tomato supply chain management across India.

## Features

- Farmer Dashboard
  - List and manage tomato produce
  - Track demand and pricing
  - Connect with logistics providers
  - View market analytics

- Consumer Dashboard
  - Browse available tomato produce
  - Place orders
  - Track deliveries
  - View price trends

- Logistics Dashboard
  - Manage delivery routes
  - Track shipments
  - Connect with farmers and consumers
  - Optimize delivery schedules

## Tech Stack

- Frontend: React.js with TypeScript
- Backend: Node.js with Express
- Database: SQLite3 with Sequelize ORM
- Authentication: JWT
- Maps Integration: Google Maps API
- Real-time Updates: Socket.io

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```bash
   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```
3. Set up environment variables:
   - Create `.env` files in both frontend and backend directories
   - Add necessary API keys and configuration

4. Initialize the database:
   ```bash
   cd backend
   npm run db:init
   ```

5. Start the development servers:
   ```bash
   # Start backend server
   cd backend
   npm run dev

   # Start frontend server
   cd ../frontend
   npm start
   ```

## Project Structure

```
fremeasy/
├── frontend/           # React frontend application
├── backend/           # Node.js backend server
│   ├── database/     # SQLite database files
│   ├── models/       # Sequelize models
│   ├── migrations/   # Database migrations
│   └── seeders/     # Database seeders
└── README.md         # Project documentation
```

## Contributing

Please read our contributing guidelines before submitting pull requests.

## License

MIT License 