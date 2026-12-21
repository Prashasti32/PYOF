# PYOF — Pay Your Own Fee

### Discover opportunities. Build your future.

PYOF is a student-focused platform that brings scholarships, internships, jobs, freelancing, and app or website testing opportunities together in one place.

It helps students discover opportunities based on their education, location, age, and available devices.

---

## Features

- **User Authentication** — Account creation and login with unique usernames and password hashing.
- **Personalized Recommendations** — Opportunities based on age, education, state, and available devices.
- **Opportunity Discovery** — Explore scholarships, internships, jobs, freelancing, and testing opportunities.
- **Save Opportunities** — Bookmark opportunities to revisit later.
- **Community Feedback** — Mark opportunities as Useful or Not Useful.
- **Report Listings** — Report broken links, suspicious details, or incorrect information.
- **Verification Tracking** — Verification dates and warnings for older listings.
- **Automatic Expiry** — Expired opportunities are automatically hidden.
- **Admin Dashboard** — Manage opportunities and review user reports.
- **Login Protection** — Rate limiting to reduce repeated login attempts.

## Tech Stack

- **HTML5** — Page structure and content
- **CSS3** — Styling and responsive layout
- **JavaScript** — Frontend functionality and interactions
- **Node.js** — Server-side JavaScript runtime
- **Express.js** — Backend framework and APIs
- **PostgreSQL** — Relational database
- **JWT Cookies** — Authentication
- **bcrypt** — Password hashing

## Requirements

- [Node.js 18 or later](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/)
- npm

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Prashasti32/PYOF.git
cd PYOF
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the database

Create a PostgreSQL database named `pyof`.

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/pyof
JWT_SECRET=your_long_random_secret
ADMIN_USERNAME=your_admin_username
```

### 5. Start the application

```bash
npm start
```

Open the application at:

`http://localhost:3000`

## Admin Account

Set `ADMIN_USERNAME` in your `.env` file before registering the admin account.

Register using that username to access the Admin section. Keep the admin password private.

## Database and Data Storage

PYOF uses PostgreSQL to store account information, profiles, opportunities, saved items, and user feedback.

- Usernames are normalized to lowercase.
- Database constraints prevent duplicate usernames.
- User-specific data is associated with internal user IDs.
- Logging out does not remove stored account data.
- Regular database backups are recommended.

## Managing Opportunities

Opportunities can be added, edited, and deleted through the Admin dashboard.

Initial opportunity data can also be maintained in `data/seed.json`.

To import seed data:

```bash
npm run seed
```

Duplicate entries are skipped by the seed script.

Always check an opportunity's official website before publishing it.

## Deployment

PYOF can be deployed using a Node.js hosting service and a managed PostgreSQL database.

Configure the following environment variables on the hosting platform:

```env
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_USERNAME=your_admin_username
DATABASE_SSL=true
NODE_ENV=production
```

Follow your hosting provider's database SSL requirements and maintain regular backups.

## Project Structure

```text
PYOF/
├── data/
│   └── seed.json
├── public/
│   ├── index.html
│   ├── app.js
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

## Future Improvements

- **Smarter Opportunity Matching** — More precise recommendations based on individual profiles and eligibility.
- **Multi-language Support** — Making the platform accessible in different languages.
- **AI-Powered Updates** — Automating opportunity updates and keeping information current.
- **Automated Report Review** — Using AI to review user reports and reduce manual admin intervention.

---

**PYOF — Pay Your Own Fee**

A platform built to help students discover opportunities and take the next step.