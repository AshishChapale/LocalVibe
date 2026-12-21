# LocalVibe — Hyperlocal Event Discovery Platform

LocalVibe is a full-stack, location-based event discovery platform that helps users discover nearby events, connect with other attendees, organize events and receive personalized recommendations.

## Live Demo

- **Frontend:** [LocalVibe](https://local-vibe-navy.vercel.app)
- **Backend:** [REST API](https://localvibe-backend-8d48.onrender.com)
- **Repository:** [GitHub](https://github.com/AshishChapale/LocalVibe)

## Problem Statement

Discovering local events is often difficult because information is scattered across social media platforms, websites and community groups.

LocalVibe addresses this problem by providing a centralized, interactive and location-aware platform for discovering and organizing nearby events.

## Key Features

### Geospatial Event Discovery
- Automatic user location detection using the browser Geolocation API.
- Distance-based event discovery using MongoDB geospatial queries.
- Adjustable search radius.
- Interactive maps powered by Leaflet and OpenStreetMap.
- Event markers, information popups and radius visualization.

### Advanced Event Filtering
- Keyword search.
- Category-based filtering.
- Today, tomorrow, weekend and upcoming event filters.
- Free and paid event filters.
- Maximum price filtering.
- Featured event filtering.

### Authentication and Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected frontend and backend routes.
- Organizer-based event modification permissions.

### Event Management
- Create, view, update and delete events.
- Address autocomplete powered by Geoapify.
- Address-to-coordinate conversion.
- Manual location selection using an interactive map.
- Dedicated My Events dashboard.

### RSVP and Social Features
- Mark events as Going or Interested.
- Update or cancel RSVP status.
- View event attendees.
- Personal RSVP dashboard.
- Search, follow and unfollow users.
- Discover which followed users are attending an event.

### Personalized Recommendations
A weighted recommendation algorithm suggests nearby events based on:
- User-selected interests.
- Previous RSVP activity.
- Event distance.
- Upcoming event timing.

### Featured Events
Featured events receive additional visibility through distinctive golden map markers and featured badges.

### Responsive Design
The application supports desktop and mobile devices, including touch-based map interaction.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Geocoding | Geoapify |
| Security | Helmet, CORS, Express Rate Limit |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

## System Architecture

```mermaid
flowchart TD
    U[User Browser] --> F[React Frontend - Vercel]
    F -->|HTTPS REST API and JWT| B[Express Backend - Render]
    B --> M[Authentication Middleware]
    M --> C[Controllers and Business Logic]
    B --> C
    C --> D[(MongoDB Atlas)]
    C --> G[Geoapify Geocoding API]
    F --> L[Leaflet and OpenStreetMap]
```

The frontend communicates with the Express backend through REST APIs. The backend handles authentication, authorization, event management, recommendation logic and database operations.

MongoDB Atlas stores users, events and RSVP records. Geoapify requests are processed through the backend to avoid exposing the API key in the frontend.

## Geospatial Search Implementation

Events are stored using the GeoJSON Point format.

```json
{
  "location": {
    "type": "Point",
    "coordinates": [73.8567, 18.5204]
  }
}
```

MongoDB uses the coordinate order longitude followed by latitude.

A geospatial index is created on the event location field:

```javascript
eventSchema.index({ location: "2dsphere" });
```

Nearby events are retrieved using the `$near` operator:

```javascript
{
  location: {
    $near: {
      $geometry: {
        type: "Point",
        coordinates: [longitude, latitude]
      },
      $maxDistance: radius * 1000
    }
  }
}
```

This enables efficient distance-based event discovery without calculating distances manually for every event.

## Recommendation Algorithm

LocalVibe implements a rule-based weighted recommendation system.

| Factor | Maximum Weight |
|---|---:|
| User interests | 40 |
| Previous RSVP activity | 30 |
| Distance | 20 |
| Event timing | 10 |
| Total | 100 |

Events are ranked according to their calculated recommendation scores.

The system uses explicit interests and historical engagement to provide personalized results without requiring an external machine learning service.

## Database Design

```mermaid
erDiagram
    USER ||--o{ EVENT : organizes
    USER ||--o{ RSVP : creates
    EVENT ||--o{ RSVP : receives
    USER }o--o{ USER : follows
```

### Users
Stores user identity, hashed passwords, interests and following relationships.

### Events
Stores event details, organizer references, dates, categories, prices, GeoJSON coordinates and featured status.

### RSVPs
Stores user-event relationships and attendance status. A compound unique index prevents duplicate RSVP records for the same user and event.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/events | Retrieve events |
| GET | /api/events/nearby | Discover nearby events |
| GET | /api/events/:id | Retrieve event details |
| POST | /api/events | Create an event |
| PATCH | /api/events/:id | Update an event |
| DELETE | /api/events/:id | Delete an event |
| GET | /api/events/my-events | Retrieve organized events |
| GET | /api/events/recommended | Retrieve personalized recommendations |

### RSVP

| Method | Endpoint | Description |
|---|---|---|
| PUT | /api/events/:id/rsvp | Create or update RSVP |
| DELETE | /api/events/:id/rsvp | Cancel RSVP |
| GET | /api/events/:id/rsvp | Retrieve RSVP status |
| GET | /api/events/:id/attendees | Retrieve attendees and friends going |
| GET | /api/events/my-rsvps | Retrieve user RSVPs |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users/profile | Retrieve user profile |
| PATCH | /api/users/interests | Update user interests |
| GET | /api/users/search | Search users |
| GET | /api/users/following | Retrieve followed users |
| PUT | /api/users/:id/follow | Follow a user |
| DELETE | /api/users/:id/follow | Unfollow a user |

Protected endpoints require a valid JWT in the Authorization header.

## Project Structure

```text
LocalVibe/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vercel.json
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account or MongoDB instance
- Geoapify API key

### 1. Clone the repository

```bash
git clone https://github.com/AshishChapale/LocalVibe.git
cd LocalVibe
```

### 2. Configure the backend

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
GEOAPIFY_API_KEY=your_geoapify_api_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Seed sample events

From the backend directory, run:

```bash
npm run seed
```

The seed script creates or updates 24 fictional sample events across different categories in Pune, Maharashtra.

Running the script again refreshes the sample event dates without creating duplicate seed events during normal sequential execution.

Use a development or demonstration database when running the seed script.

### 4. Configure the frontend

Open a separate terminal:

```bash
cd LocalVibe/frontend
npm ci
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Security Measures

- Password hashing using bcrypt.
- JWT verification middleware.
- Event ownership authorization.
- Restricted CORS configuration.
- HTTP security headers using Helmet.
- Authentication and geocoding rate limiting.
- Request payload size limits.
- Environment-based credential management.
- Server-side geocoding API integration.
- Git exclusion of sensitive environment
