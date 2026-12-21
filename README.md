## **PYOF — Pay Your Own Fee !**
**Discover opportunities. Build your future**



PYOF is a student-focused platform that brings scholarships, internships, jobs, freelancing, and app or website testing opportunities together in one place.
The idea behind PYOF is to make it easier for students to find opportunities that match their education, location, age, and available devices.



<p align="center">

&#x20; <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js\&logoColor=white" alt="Node.js"></a>

&#x20; <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express.js-Backend-black?logo=express" alt="Express"></a>

&#x20; <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql\&logoColor=white" alt="PostgreSQL"></a>

&#x20; <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript\&logoColor=black" alt="JavaScript"></a>

</p>



\---



**What PYOF offers-**



\- Account creation and login with unique usernames and password hashing.

\- Personalized recommendations based on age, education, state, and available devices.

\- Opportunity discovery across scholarships, internships, jobs, freelancing, and testing.

\- Save opportunities to revisit them later.

\- Useful / Not Useful feedback to help users share their experience.

\- Report listings with broken links, suspicious details, or incorrect information.

\- Verification information with dates and warnings for older listings.

\- Automatic expiry handling for expired opportunities.

\- Admin dashboard to manage listings and review reports.

\- Login rate limiting to reduce repeated login attempts.



**Built With-**



## 🛠️ Tech Stack --

- **🌐 HTML5** — Page structure and content
- **🎨 CSS3** — Styling and responsive design
- **⚡ JavaScript** — Frontend functionality and interactions
- **🟢 Node.js** — Server-side JavaScript runtime
- **🚀 Express.js** — Backend framework and REST APIs
- **🐘 PostgreSQL** — Database and data storage
- **🔐 JWT Cookies** — Secure user authentication
- **🔑 bcrypt** — Password hashing and protection



## Requirements-



\- \[Node.js 18+](https://nodejs.org/)

\- \[PostgreSQL](https://www.postgresql.org/)

\- npm



**Setup**



1. Clone the repository



```bash

git clone https://github.com/Prashasti32/PYOF.git

```



2. Move into the project directory



```bash

cd pyof

```



3. Install dependencies



```bash

npm install

```



4. Create a PostgreSQL database\*\*



Create a database named `pyof`.



5. Create a `.env` file



Add the following configuration in the project root:



```env

DATABASE\_URL=postgres://postgres:YOUR\_PASSWORD@localhost:5432/pyof

JWT\_SECRET=your\_long\_random\_secret

ADMIN\_USERNAME=your\_admin\_username

```




6. Start the server



```bash

npm start

```



7. Open PYOF



\[http://localhost:3000](http://localhost:3000)



## Admin Account-



Set `ADMIN\_USERNAME` in your `.env` file before registering the admin account.



Register using that username to access the Admin section. Keep the admin password private and use a strong password.



## Database and Data Storage-



PYOF uses PostgreSQL to store account information, profiles, opportunities, saved items, and user feedback.



\- Usernames are normalized to lowercase.

\- Database constraints prevent duplicate usernames.

\- User-specific data is associated with internal user IDs.

\- Logging out does not remove stored account data.

\- Regular database backups are recommended.


## Managing Opportunities-



Opportunities can be added, edited, and deleted from the Admin dashboard.



Initial opportunity data can also be maintained in `data/seed.json`.



To import seed data, run:



```bash

npm run seed

```



Duplicate entries are skipped by the seed script.



Always check an opportunity's official website before publishing it. Avoid listings that ask applicants to pay application or joining fees.



## Deployment-



PYOF can be deployed using a Node.js hosting service and a managed PostgreSQL database.



Configure these environment variables on your hosting platform:



```env

DATABASE\_URL=your\_database\_connection\_string

JWT\_SECRET=your\_long\_random\_secret

ADMIN\_USERNAME=your\_admin\_username

DATABASE\_SSL=true

NODE\_ENV=production

```



Follow your hosting provider's database SSL requirements and maintain regular backups.



## Project Structure-


```text

pyof/

├── server.js

├── db.js

├── lib.js

├── seed.js

├── schema.sql

├── package.json

├── data/

│   └── seed.json

└── public/

&#x20;   ├── index.html

&#x20;   ├── app.js

&#x20;   └── style.css

```



## Future Improvements --

- **Smarter Opportunity Matching** — More precise opportunity recommendations based on individual profiles and eligibility.
- **Multi-language Support** — Making the platform accessible in different languages.
- **AI-Powered Updates** — Automating opportunity updates and keeping information current.
- **Automated Report Review** — Using AI to review user reports and reduce the need for constant manual admin intervention.






## **PYOF — Pay Your Own Fee**
A project built to help students discover opportunities and take the next step.

