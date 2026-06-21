# LearnFlow API

Production-minded Express and MongoDB backend for the LearnFlow LMS.

## Structure

- `config`: environment, database, and provider setup.
- `models`: MongoDB/Mongoose schemas.
- `controllers`: HTTP request and response handling.
- `routes`: endpoint definitions.
- `middlewares`: auth, roles, validation, errors, and rate limiting.
- `services`: business logic that should not live inside controllers.
- `validators`: request schemas.
- `utils`: shared API response, error, async, token, and logger helpers.

## Run Locally

```bash
npm install
npm run dev
```

The API can start without MongoDB in development, but database routes need `MONGO_URI`.

## First Endpoints

```txt
GET    /api/health
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
GET    /api/courses
POST   /api/courses
GET    /api/lessons/course/:courseId
POST   /api/enrollments/courses/:courseId
GET    /api/progress/me
POST   /api/quizzes/:quizId/submit
```
