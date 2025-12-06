# CRM for Loan Using Meta Leads

A comprehensive Customer Relationship Management (CRM) system built with React (Vite) and Node.js for managing loan leads from Meta Ads and other advertising platforms.

## 🚀 Features

- **User Authentication**: Secure login system
- **Dashboard**: Overview of all leads with statistics
- **Lead Management**: View and manage leads from various sources (Meta Ads, Google Ads, etc.)
- **Lead Cards**: Interactive cards with contact options (Call, Message, WhatsApp, Email)
- **Follow-ups**: Track and manage scheduled follow-ups
- **Activities**: Monitor all interactions with leads
- **Notes**: Add and manage notes for each lead
- **Responsive Design**: Built with Tailwind CSS for a modern, responsive UI

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## 🛠️ Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔑 Demo Credentials

- **Email**: admin@crm.com
- **Password**: admin123

## 📁 Project Structure

```
CRM For Loan Using meta leads/
├── backend/
│   ├── server.js          # Express server with API routes
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── DashboardHome.jsx
│   │   │   ├── LeadsList.jsx
│   │   │   ├── FollowUps.jsx
│   │   │   ├── Activities.jsx
│   │   │   └── Notes.jsx
│   │   ├── services/      # API services
│   │   │   └── api.js
│   │   ├── App.jsx        # Main app with routing
│   │   └── index.css      # Tailwind CSS imports
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
```

## 🎨 Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📊 Features Overview

### Dashboard
- Total leads count
- New leads count
- Contacted leads count
- Qualified leads count
- Recent leads with quick actions

### Leads Management
- View all leads in a table format
- Filter by status (New, Contacted, Qualified)
- Search by name, email, or phone
- Lead details with source tracking

### Follow-ups
- View pending and completed follow-ups
- Mark follow-ups as complete
- Track scheduled dates and times
- Notes for each follow-up

### Activities
- Track all lead interactions
- Filter by activity type (Call, Email, Message, WhatsApp)
- Timeline view of all activities
- Activity descriptions and timestamps

### Notes
- Add notes for specific leads
- View all notes or filter by lead
- Delete notes
- Timestamps for each note

## 🔌 API Endpoints

### Authentication
- `POST /api/login` - User login

### Leads
- `GET /api/leads` - Get all leads
- `GET /api/leads/:id` - Get specific lead
- `POST /api/leads` - Create new lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### Follow-ups
- `GET /api/followups` - Get all follow-ups
- `POST /api/followups` - Create follow-up
- `PUT /api/followups/:id` - Update follow-up

### Activities
- `GET /api/activities` - Get all activities
- `POST /api/activities` - Create activity

### Notes
- `GET /api/notes` - Get all notes (with optional leadId query)
- `POST /api/notes` - Create note
- `DELETE /api/notes/:id` - Delete note

## 🚀 Usage

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Login with demo credentials
4. Explore the dashboard and manage your leads

## 📝 Notes

- The backend currently uses in-memory data storage. For production, integrate with a database (MongoDB, PostgreSQL, etc.)
- The authentication is simplified for demo purposes. Implement proper JWT authentication for production
- Add environment variables for API URLs and other configurations

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements.

## 📄 License

This project is open source and available under the MIT License.
