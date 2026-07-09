# Connectly — Mini Social Media App
### CodeAlpha Full Stack Development Internship — Task 2

A mini social media platform with user profiles, posts, comments, and a like/follow system.

## Features
- User registration & login
- Create posts (text + optional image URL)
- Like / unlike posts
- Comment on posts
- Follow / unfollow other users
- User profiles with follower/following/post counts
- Dark-themed responsive UI

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript (vanilla, fetch API)
- **Backend:** Node.js, Express.js
- **Database:** File-based JSON store (`backend/data/*.json`) — swappable for MongoDB/MySQL

## Project Structure
```
social-media-platform/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── data/                # users.json, posts.json
│   ├── routes/
│   │   ├── users.js         # register, login, profile, follow
│   │   └── posts.js         # create, like, comment, feed
│   └── package.json
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## How to Run
```bash
cd backend
npm install
npm start
```
Then open **http://localhost:5001** in your browser (the backend serves the frontend automatically).

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/users/register | Register a new user |
| POST | /api/users/login | Login |
| GET | /api/users | List all users |
| GET | /api/users/:id | Get a profile |
| POST | /api/users/:id/follow | Follow/unfollow a user |
| GET | /api/posts | Full feed |
| GET | /api/posts/user/:userId | A user's posts |
| POST | /api/posts | Create a post |
| POST | /api/posts/:id/like | Like/unlike a post |
| POST | /api/posts/:id/comments | Add a comment |

## Notes for Submission
- Repo name to use on GitHub: `CodeAlpha_SocialMediaApp`
- Push this whole folder as the repo root, commit, and add the link to your submission form.
- Remember: LinkedIn post tagging @CodeAlpha + short video walkthrough are required by the internship instructions.
