# PYOF - Pay Your Own Fee

PYOF is a Node.js and PostgreSQL platform that helps students discover scholarships, internships, jobs, freelancing work, and app or website testing opportunities.

## Features

- Account signup and login with hashed passwords and JWT cookies
- Profiles with age, education, state, devices, and language preferences
- Opportunity search and filters
- Personalized recommendations
- Saved opportunities
- Useful or not-useful community feedback
- Listing reports and an admin review dashboard
- Admin tools to add, edit, hide, and remove opportunities
- Automatic hiding of expired opportunities
- English and Hindi interface support

## Tech Stack

- HTML, CSS, and vanilla JavaScript
- Node.js 18+
- Express.js
- PostgreSQL
- `pg` for database access
- `bcryptjs` for password hashing
- `jsonwebtoken` for authentication
- `cookie-parser` and `dotenv`

## Prerequisites

- Node.js 18 or newer
- npm
- PostgreSQL

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/Prashasti32/PYOF.git
cd PYOF
npm install
```

### 2. Create a PostgreSQL database

Create a database named `pyof` using your PostgreSQL client:

```sql
CREATE DATABASE pyof;
```

### 3. Configure environment variables

Create `.env` in the project root:

```env
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/pyof
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_USERNAME=your_admin_username
PORT=3000
DATABASE_SSL=false
NODE_ENV=development
```

`DATABASE_URL` and `JWT_SECRET` are the important values. `DATABASE_URL` is required; the server exits if it is missing.

- `DATABASE_SSL=true` enables SSL for hosted PostgreSQL connections.
- `ADMIN_USERNAME` is a case-insensitive username that receives admin access after signup.
- `PORT` defaults to `3000`.
- `NODE_ENV=production` enables production cookie security behavior.

Generate a strong JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Start the database schema

The application creates or updates the required tables automatically during startup. You do not need to run `schema.sql` manually.

To load the included example opportunities:

```bash
npm run seed
```

The seed script reads `data/seed.json` and skips duplicate title-and-link pairs.

### 5. Start the application

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Admin Account

Set `ADMIN_USERNAME` in `.env` before creating the account. Sign up with exactly that username, without requiring it to differ in capitalization.

The admin dashboard is available to that account after login.

Keep the admin password and `JWT_SECRET` private.

## Data and Database

PYOF stores users, profiles, opportunities, bookmarks, votes, and reports in PostgreSQL. The database schema is in `schema.sql`.

- Usernames are stored and checked in lowercase.
- Passwords are hashed; plain-text passwords are not stored.
- JWT authentication is stored in an HTTP cookie.
- Logout does not delete stored account data.
- Regular database backups are recommended.

## Project Structure

```text
PYOF/
├── data/
│   └── seed.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── db.js
├── lib.js
├── package.json
├── package-lock.json
├── schema.sql
├── seed.js
├── server.js
└── README.md
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server |
| `npm run seed` | Create the schema and import `data/seed.json` |

## Deployment

Use a Node.js host with managed PostgreSQL.

Set at least these environment variables:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_USERNAME=your_admin_username
DATABASE_SSL=true
PORT=3000
NODE_ENV=production
```

Use the hosting provider's PostgreSQL connection string and SSL configuration. Deploy the project without committing `.env` or database credentials.
