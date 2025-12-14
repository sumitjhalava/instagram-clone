# Instagram Clone

A full-stack social media platform inspired by Instagram. Users can create accounts, share posts, follow other users, like and comment on posts.

## Features

- User authentication (signup/login/logout)
- Create posts with image URLs and captions
- Like and unlike posts
- Comment on posts
- Follow and unfollow users
- Personalized feed showing posts from followed users
- User profiles with post counts and follower statistics

## Tech Stack

- **Backend**: Django 4.2, Django REST Framework
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: SQLite
- **Authentication**: Django Sessions

## API Endpoints

### Authentication
- `POST /api/auth/signup/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `GET /api/auth/profile/me/` - Get current user profile
- `GET /api/auth/profile/{username}/` - Get user profile by username

### Social Features
- `POST /api/auth/follow/` - Follow/unfollow users

### Posts
- `GET /api/posts/` - Get all posts
- `POST /api/posts/` - Create new post
- `GET /api/posts/feed/` - Get personalized feed
- `GET /api/posts/{id}/` - Get post details with comments
- `POST /api/posts/{id}/like/` - Like/unlike post
- `POST /api/posts/{id}/comment/` - Add comment to post

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd instagram-clone
```

2. Create virtual environment
```bash
python -m venv instagram_env
instagram_env\Scripts\activate  # Windows
source instagram_env/bin/activate  # Mac/Linux
```

3. Install dependencies
```bash
pip install -r requirements.txt
```

4. Run migrations
```bash
python manage.py migrate
```

5. Create superuser (optional)
```bash
python manage.py createsuperuser
```

6. Start development server
```bash
python manage.py runserver
```

7. Access the application
- Main App: http://127.0.0.1:8000/
- Admin Panel: http://127.0.0.1:8000/admin/

## Project Structure

```
instagram-clone/
├── instagram_clone/     # Django project settings
├── accounts/            # User authentication and follow system
├── posts/              # Posts, likes, and comments
├── frontend/           # HTML templates and static files
│   ├── templates/
│   └── static/
├── instagram_env/      # Virtual environment
├── manage.py
└── requirements.txt
```

## Database Models

- **User**: Django's built-in user model
- **Follow**: User following relationships
- **Post**: User posts with image URLs and captions
- **Like**: Post likes by users
- **Comment**: Comments on posts

## Usage

1. Sign up for a new account or login with existing credentials
2. Create posts by providing image URLs and captions
3. Like and comment on posts from other users
4. Follow users to see their posts in your personalized feed
5. View user profiles to see their posts and statistics

---

**Developer**: Sumit Jhalava  
**Date**:14 December 2024  
**Purpose**: TRUEiGTECH Software Engineer Assessment