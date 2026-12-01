# Viva Questions and Answers

**1. What is React?**
A JavaScript library for building user interfaces from reusable components.

**2. What is a component?**
A reusable piece of UI written as a function that returns JSX, e.g. `Sidebar`, `StudentTable`.

**3. What are props?**
Inputs passed from a parent component to a child, like function arguments. Example: `<StudentTable students={students} />`.

**4. What is `useState`?**
A hook that stores data inside a component. When the state changes, React re-renders the component.

**5. What is `useEffect`?**
A hook for side effects such as fetching data. It runs after render, and re-runs when its dependency array changes. `[]` means run once.

**6. What is React Router?**
A library that gives a single-page app multiple "pages" and URLs without reloading, using `Routes`, `Route`, `Link`, `useParams`, `useNavigate`.

**7. What is the Fetch API?**
A browser function to send HTTP requests (GET, POST, PUT, DELETE) and read the response, usually as JSON.

**8. What is Vite?**
A fast build tool and dev server for React projects.

**9. What is Node.js?**
A runtime that runs JavaScript outside the browser, on the server.

**10. What is Express.js?**
A Node.js framework to create servers and REST APIs with routes and middleware.

**11. What is a REST API?**
An API that uses HTTP methods and URLs to work with resources, e.g. `GET /api/students`.

**12. Which HTTP methods did you use?**
GET (read), POST (create), PUT (update), DELETE (remove).

**13. What is CRUD?**
Create, Read, Update, Delete: the four basic data operations.

**14. What is MongoDB?**
A NoSQL database that stores data as JSON-like documents in collections.

**15. What is MongoDB Atlas?**
MongoDB's cloud service. It hosts the database so we do not install MongoDB locally.

**16. What is Mongoose?**
A library that lets Node.js define schemas and models and work with MongoDB easily.

**17. What is a schema?**
The structure and rules of a document: field names, types, required, unique, validation.

**18. What is a model?**
A Mongoose class created from a schema that provides methods like `find`, `create`, `findByIdAndUpdate`.

**19. What is CORS and why did you need it?**
Cross-Origin Resource Sharing. React (port 5173) and Express (port 5000) are different origins, so the backend must allow the frontend, otherwise the browser blocks the request.

**20. What is JSON?**
JavaScript Object Notation: a text format for exchanging data, e.g. `{"name":"Rahul"}`.

**21. What are environment variables? Why use `.env`?**
Configuration values outside the code, such as the database URL. They keep secrets out of GitHub.

**22. What is middleware?**
A function that runs between the request and response, e.g. `express.json()`, `cors()`, and the error handler.

**23. Why are `/stats` and `/search` placed before `/:id`?**
Express matches routes in order. If `/:id` came first, "stats" would be treated as an id.

**24. How do you handle errors?**
Controllers use `try/catch` and call `next(error)`. A central error middleware sends clean JSON with the right status code (400, 404, 409, 500).

**25. How do you prevent duplicate Student IDs?**
`unique: true` in the schema creates a unique index. A duplicate gives MongoDB error code 11000, which we return as HTTP 409.

**26. Common HTTP status codes?**
200 OK, 201 Created, 400 Bad Request, 404 Not Found, 409 Conflict, 500 Server Error.

**27. What is Postman?**
A tool to send requests to an API and check responses without a frontend.

**28. What is Git? What is GitHub?**
Git is a version control tool on your computer. GitHub is a website that hosts Git repositories online.

**29. Why do we add `node_modules` and `.env` to `.gitignore`?**
`node_modules` is large and can be reinstalled; `.env` contains secrets.

**30. How do frontend and backend communicate?**
React calls `fetch("http://localhost:5000/api/students")`; Express handles it, queries MongoDB and returns JSON; React shows the data.

**31. How are dashboard statistics calculated?**
The `/stats` endpoint uses `countDocuments` on MongoDB, so the numbers are always real data.

**32. How does search work?**
The backend builds a case-insensitive regular expression and searches studentId, fullName, email, course and department with `$or`.

---

# Presentation Script (about 2 minutes)

Good morning. My project is the **Student Management System**, a full stack web application to manage student
records. The **frontend** is built with React and Vite, using React Router for navigation and the Fetch API to
talk to the server. The **backend** is built with Node.js and Express and follows an MVC structure: routes,
controllers and a Mongoose model. The data is stored in **MongoDB Atlas**, in the `students` collection.

The user can see a **dashboard** with live statistics, add a student using a validated form, view all students
in a table, search by ID, name, email, course or department, filter by course, department, gender and status,
view full details, edit and delete a student. Before deleting, a confirmation dialog appears.

When the user performs an action, React sends an HTTP request to the Express REST API. Express validates the
data, Mongoose saves or reads it from MongoDB, and the response comes back as JSON. The backend also prevents
duplicate student IDs and emails and returns proper status codes. I tested the API with **Postman**, used
**Git and GitHub** for version control, and kept secrets in `.env` files. In future, I can add login,
pagination and report export. Thank you.
