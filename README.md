# CodeAlpha_SocialMediaApp

A mini Social Media Web Application built during my internship at **CodeAlpha**.

## 🚀 Features

- 👤 User Registration & Login (JWT Authentication)
- 📝 Create, View & Delete Posts
- ❤️ Like / Unlike Posts
- 💬 Comment on Posts
- 👥 Follow / Unfollow Users
- 🙍 User Profile Page with Followers & Following Count

## 🛠️ Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | HTML, CSS, JavaScript   |
| Backend    | Node.js, Express.js     |
| Database   | SQLite (better-sqlite3) |
| Auth       | JWT + Bcrypt            |

## 📁 Project Structure

CodeAlpha_SocialMediaApp/
├── db/
│   └── database.js
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── posts.js
│   └── users.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server.js
├── package.json
└── README.md

## ⚙️ Installation & Setup

### 1. Clone the repository

git clone https://github.com/YOUR_USERNAME/CodeAlpha_SocialMediaApp.git
cd CodeAlpha_SocialMediaApp

### 2. Install dependencies

npm install

### 3. Run the server

node server.js

### 4. Open in browser

http://localhost:3000

## 📡 API Endpoints

### Auth

| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| POST   | /api/auth/register | Register new user |
| POST   | /api/auth/login    | Login & get token |

### Posts

| Method | Endpoint                | Description          |
|--------|-------------------------|----------------------|
| GET    | /api/posts              | Get all posts (feed) |
| POST   | /api/posts              | Create a post        |
| DELETE | /api/posts/:id          | Delete a post        |
| POST   | /api/posts/:id/like     | Like / Unlike post   |
| GET    | /api/posts/:id/comments | Get comments         |
| POST   | /api/posts/:id/comments | Add a comment        |

### Users

| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | /api/users/:username  | Get user profile    |
| PUT    | /api/users/me/profile | Update bio & avatar |
| POST   | /api/users/:id/follow | Follow / Unfollow   |

## 🔐 Authentication

- Passwords are hashed using **Bcrypt**
- JWT Token is used for all protected routes
- Token stored in **localStorage** on frontend

## 📸 Screenshots

Add your app screenshots here after taking them!

## 👨‍💻 Developed By

Your Name
CodeAlpha Internship — Web Development Domain

## 📄 License

This project is part of the CodeAlpha Internship Program.
