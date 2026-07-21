# BlogPost — Full-Stack Blog Application

A full-stack blog platform built with **React.js**, **Material UI**, **TipTap Editor**, **Django**, **Django REST Framework**, and **JWT authentication**. The project supports user registration, login/logout, password reset through OTP, blog creation/editing, blog listing, category filtering, search, pagination, featured images, and authenticated user blog management.





## Project Overview

**BlogPost** is a portfolio-ready blogging application where users can create accounts, authenticate with JWT, write rich blog content, upload profile images, upload featured blog images, browse published blogs, and manage their own posts.

The frontend is built with a clean **Material UI** design system and React Router navigation. The backend uses Django REST Framework with custom user authentication, OTP-based password reset, blog CRUD APIs, pagination, filtering, and search.



## Main Features

### Authentication

- User signup with profile image upload.
- Email-based login.
- JWT access and refresh token support.
- Logout with refresh token handling.
- Protected routes for authenticated users.
- Public route protection for login/signup pages.
- Password reset using OTP:
  - Send OTP.
  - Verify OTP.
  - Set new password.

### Blog Management

- Create blog posts.
- Edit existing blog posts.
- Delete own blog posts.
- View individual blog details.
- Upload featured images.
- Rich text editing with TipTap.
- Blog categories:
  - Arts
  - Games
  - Support
  - Technology
  - Health
  - Business

### Blog Browsing

- Public blog listing.
- Search blog posts.
- Filter blogs by category.
- Paginated blog results.
- Responsive blog cards.
- Individual blog detail page.

### UI/UX

- Material UI components.
- Responsive navigation bars.
- Guest and user-specific navbars.
- Mobile drawer navigation.
- Loading states.
- Error and success feedback.
- Clean card-based layout.
- Responsive forms for mobile, tablet, laptop, and desktop.

---

## Tech Stack

### Frontend

- React.js
- Vite
- React Router DOM
- Material UI
- MUI Icons
- Axios
- React Toastify
- TipTap Editor
- Bootstrap / React Bootstrap

### Backend

- Python
- Django
- Django REST Framework
- Simple JWT
- Django CORS Headers
- Pillow
- SQLite for local development

---

## Project Structure

```text
Blog Post/
├── backend/
│   ├── accounts/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   └── utils.py
│   ├── blogs/
│   │   ├── models.py
│   │   ├── pagination.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── blogpost/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── GuestNavBar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PublicRoute.jsx
│   │   │   └── UserNavBar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   └── Layout.jsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Signup.jsx
│   │   │   │   ├── ForgetPassword.jsx
│   │   │   │   ├── VerifyOTP.jsx
│   │   │   │   └── SetNewPassword.jsx
│   │   │   ├── BlogDetails.jsx
│   │   │   ├── BlogList.jsx
│   │   │   ├── Blogs.jsx
│   │   │   ├── Filter.jsx
│   │   │   ├── Home.jsx
│   │   │   └── WriteBlog.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Backend Setup

Open a terminal in the project root.

```bash
cd backend
```

Create and activate a virtual environment.

### Windows

```bash
python -m venv venv
venv\Scripts\activate
```

### macOS / Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

Install backend dependencies.

```bash
pip install -r requirements.txt
```

Run database migrations.

```bash
python manage.py makemigrations
python manage.py migrate
```


---

## Frontend Setup

Open another terminal in the project root.

```bash
cd frontend
```

Install frontend dependencies.

```bash
npm install
```

Start the Vite development server.

```bash
npm run dev
```
