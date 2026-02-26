# 🌳 Family Tree Web Application

An interactive full-stack Family Tree web app with a modern dark-themed UI. Visualize and manage family relationships through a dynamic SVG tree layout.

## Tech Stack

| Layer    | Technology                              |
| -------- | --------------------------------------- |
| Frontend | React 18, Vite, d3-hierarchy, Framer Motion |
| Backend  | Node.js, Express                        |
| Database | MongoDB (Mongoose)                      |

## Features

- **Interactive SVG tree** with circular nodes and curved connecting lines
- **Click-based action menu** — Add Father, Add Mother, Add Child, Edit, Delete
- **Automatic layout** via d3-hierarchy tree algorithm
- **Zoom & pan** — mouse wheel zoom, click-and-drag pan
- **Smooth animations** — entrance animations, animated path drawing
- **Business logic** — prevents circular relationships, enforces max 1 father + 1 mother
- **Gender-based color coding** — blue (male), pink (female), green (other)
- **Dark theme** with subtle gradients and grid background

## Prerequisites

- **Node.js** ≥ 18
- **Docker** (for running MongoDB)

## MongoDB Setup (Docker)

If you don't have MongoDB installed locally, you can run it using Docker:

```bash
cd familytree
docker-compose up -d
```

This will start a MongoDB container named `familytree-mongodb` on port `27017`.

## Getting Started

### 1. Clone & Install

```bash
# Install backend dependencies
cd familytree/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Seed the Database

```bash
cd familytree/backend
npm run seed
```

This creates a 3-generation sample family (8 members).

### 3. Start the Backend

```bash
cd familytree/backend
npm run dev
```

Server starts at `http://localhost:5001`

### 4. Start the Frontend

```bash
cd familytree/frontend
npm run dev
```

App opens at `http://localhost:5173`

## API Endpoints

| Method | Endpoint            | Description                                   |
| ------ | ------------------- | --------------------------------------------- |
| GET    | `/api/members`      | Fetch all family members                      |
| GET    | `/api/members/:id`  | Fetch a single member                         |
| POST   | `/api/members`      | Create a member (auto-links parent ↔ child)   |
| PUT    | `/api/members/:id`  | Update member info (name, gender, DOB)        |
| DELETE | `/api/members/:id`  | Delete member and clean up all references     |

## Member Schema

```json
{
  "_id": "ObjectId",
  "name": "string",
  "gender": "male | female | other",
  "dateOfBirth": "string (YYYY-MM-DD)",
  "fatherId": "ObjectId | null",
  "motherId": "ObjectId | null",
  "childrenIds": ["ObjectId"]
}
```

## Project Structure

```
familytree/
├── backend/
│   ├── server.js               # Express entry point
│   ├── config/db.js            # MongoDB connection
│   ├── models/Member.js        # Mongoose schema
│   ├── routes/members.js       # REST API routes
│   ├── middleware/validation.js # Business logic
│   └── seed.js                 # Sample data seeder
└── frontend/
    └── src/
        ├── App.jsx             # Root component
        ├── context/            # useReducer state management
        ├── components/         # TreeView, TreeNode, TreeLink, etc.
        ├── hooks/              # useTreeLayout (d3-hierarchy)
        └── utils/              # Axios API helpers
```

## Usage

1. Open the app at `http://localhost:5173`
2. Click any node to see the action menu
3. Use the menu to add parents, children, edit info, or delete
4. Use mouse wheel to zoom, click-and-drag to pan
5. Use the toolbar buttons for precise zoom control
