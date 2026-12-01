import { Link } from "react-router-dom";

const stack = [
  ["Frontend", "React.js (Vite), React Router DOM, CSS3, Fetch API, React Hooks"],
  ["Backend", "Node.js, Express.js, REST API, CORS"],
  ["Database", "MongoDB Atlas with Mongoose"],
  ["Tools", "VS Code, Postman, Git, GitHub, npm"],
];

const objectives = [
  "Build a responsive React interface",
  "Create a REST API with Express.js",
  "Store data permanently in MongoDB",
  "Implement full CRUD, search and filters",
  "Validate data on frontend and backend",
  "Test the API with Postman and manage code with Git",
];

export default function About() {
  return (
    <div>
      <div className="page-head">
        <h2>About Project</h2>
        <p>Student Management System – Full Stack Mini Project</p>
      </div>

      <div className="card about">
        <h3>Introduction</h3>
        <p>
          The Student Management System helps colleges and schools keep student records in one
          organised place. Instead of paper registers or spreadsheets, staff can add, update, find and
          remove student information from any browser.
        </p>
        <h3>Aim</h3>
        <p>
          To develop a complete student management application using React.js, Node.js, Express.js and
          MongoDB that allows users to create, view, update, search, filter and delete student records.
        </p>
        <h3>Objectives</h3>
        <ul>{objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        <h3>Key Features</h3>
        <ul>
          <li>Dashboard with live statistics from MongoDB</li>
          <li>Add, view, edit and delete students</li>
          <li>Search by ID, name, email, course or department</li>
          <li>Filter by course, department, gender and status</li>
          <li>Unique Student ID and email checks</li>
          <li>Responsive layout for all screen sizes</li>
        </ul>
        <h3>Technology Stack</h3>
        <table className="table stack-table">
          <tbody>
            {stack.map(([k, v]) => (
              <tr key={k}><th>{k}</th><td>{v}</td></tr>
            ))}
          </tbody>
        </table>
        <h3>How it works</h3>
        <p>
          React (port 5173) sends requests to the Express API (port 5000). Express validates the data
          and uses Mongoose to read or write MongoDB Atlas, then returns the result as JSON.
        </p>
        <div className="about-cta">
          <Link to="/contact" className="btn btn-primary">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}
