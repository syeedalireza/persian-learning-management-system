# Persian Learning Management System

A full-stack learning management system built for Persian/Farsi educational institutions. This platform handles everything from student enrollment to class scheduling, homework assignments, and parent communication.

## What's Inside

Built with modern web technologies and containerized for easy deployment:

- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Backend**: NestJS with a REST API and Swagger documentation
- **Database**: MySQL 8.0
- **Caching**: Redis for session management and performance
- **Storage**: MinIO for file uploads and media
- **Infrastructure**: Docker Compose orchestrates everything

## Getting Started

You'll need Docker Desktop installed. That's pretty much it.

### Quick Start (Windows)

If you're on Windows, there's a convenience script:

```powershell
.\restart-lms.ps1
```

Or if you prefer Command Prompt:

```cmd
restart-lms.bat
```

### Manual Setup

If you want more control or you're on Linux/Mac:

```bash
docker-compose down
docker-compose up --build -d
```

Give it about 30-60 seconds for everything to spin up. You can watch the logs:

```bash
docker-compose logs -f
```

Once ready, open your browser to `http://localhost`. The API docs are at `http://localhost/api/docs`.

## Architecture

We use Nginx as a reverse proxy sitting in front of everything. It routes `/api` requests to the backend and everything else to the frontend. This keeps things clean and means you don't need to remember port numbers.

All the backend services (database, cache, storage) are isolated in the Docker network. Only Nginx talks to the outside world on port 80.

## Development

Hot reload works for both frontend and backend:

- Frontend code lives in `frontend/src`
- Backend code is in `backend/src`

Just edit and save. Your changes will show up automatically (backend restarts on file changes).

## Sample Data

There's a seeding script that populates the database with realistic test data. It creates hundreds of students, teachers, parents, classes, and assignments.

**Windows:**
```cmd
seed-data.bat
```

**Linux/Mac:**
```bash
chmod +x seed-data.sh
./seed-data.sh
```

Default password for all test accounts is `123456`. You can log in as:
- `teacher1@school.edu`
- `student1@school.edu`
- `parent1@school.edu`

## Features

The system supports multiple user roles with different dashboards and permissions:

**Admin Panel**
- User management (students, teachers, parents)
- Class and schedule creation
- Academic year configuration
- System settings and monitoring

**Teacher Dashboard**
- Class roster and attendance
- Assignment creation and grading
- Schedule management
- Student progress tracking

**Student Portal**
- Class schedule and materials
- Homework submission
- Grades and progress reports
- Communication with teachers

**Parent Access**
- Monitor child's progress
- View grades and attendance
- Communicate with teachers
- Payment tracking

## RTL Support

The entire interface supports right-to-left layout for Persian content. It automatically adjusts based on the language.

## Production Deployment

The project includes production-ready Docker configurations. Check `docker-compose.prod.yml` for the production setup. You'll want to:

1. Set proper environment variables (copy `.env.example` to `.env`)
2. Configure SSL certificates (we include Let's Encrypt scripts)
3. Set strong passwords for all services
4. Review the security settings in `SECURITY.md`

## Contributing

This is an open-source project. Contributions are welcome. Check `CONTRIBUTING.md` for guidelines.

## License

See the LICENSE file for details.

---

Built by Alireza Aminzadeh
