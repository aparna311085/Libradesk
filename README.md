# LibraDesk – Library Management System

## Project Description
LibraDesk is a Library Management System developed using the MERN stack. It helps manage books, students, book issuing, and returns through a simple and user-friendly web interface.

## Features

- Dashboard with library statistics.
- Add, view, update, search, and delete books.
- Add, view, update, search, and delete student records.
- Issue books to registered students.
- Return issued books.
- Automatic available-copy updates when books are issued or returned.
- Prevent deletion of books or students with active book issues.
- Form validation and error handling.
- MongoDB database integration.

## Technologies Used

**Frontend**
- React
- Vite
- React Router
- Axios
- Lucide React
- CSS

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB

**Development Tools**
- Visual Studio Code
- Code0 VS Code Extension
- MongoDB Compass
- Postman

## Project Architecture

The application follows a client-server architecture.

- React frontend handles the user interface.
- Axios sends HTTP requests to the backend.
- Express.js provides REST API endpoints.
- Controllers handle application logic.
- Mongoose models define database structures.
- MongoDB stores books, students, and issued-book records.

## Project Structure

```text
Libradesk/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd Libradesk
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder using `.env.example` as a reference.

Example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/libradesk
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder using `.env.example` as a reference.

Example:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books` | Get all books |
| GET | `/api/books/:id` | Get a book |
| POST | `/api/books` | Add a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |
| GET | `/api/students` | Get all students |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/issued-books` | Get active issued books |
| POST | `/api/issued-books` | Issue a book |
| PUT | `/api/issued-books/:id/return` | Return a book |
| GET | `/api/dashboard` | Get dashboard statistics |

## Testing

The following workflows were manually tested:

- Book creation, retrieval, updating, and deletion.
- Student creation, retrieval, updating, and deletion.
- Book issuing and returning.
- Available-copy updates after issuing and returning.
- Duplicate return prevention.
- Prevention of deleting books or students with active issues.
- Dashboard statistics.
- Invalid ID handling and unknown API routes.

Frontend build and lint checks were also performed.

## AI-Assisted Development Experience

Code0, the AI coding assistant integrated into Visual Studio Code, was used during development to support implementation and code review.

Examples of development tasks:

1. Assisted with setting up the MERN project structure.
2. Assisted with creating backend models, controllers, and API routes.
3. Assisted with implementing React pages and reusable form components.
4. Assisted with reviewing code quality and identifying potential improvements.
5. Assisted with checking API behavior and application build results.

AI-generated suggestions were reviewed and tested during development. The project was also manually tested to understand its functionality.

## Limitations

- The application currently runs with a local MongoDB database.
- User authentication and role-based access control are not implemented.
- Automated backend test cases are not included.

## Future Enhancements

- User authentication and role-based access.
- Book reservation functionality.
- Fine calculation for overdue books.
- Automated testing.

## Author

Developed as a MERN Stack application project for a Software Developer Internship Assessment.