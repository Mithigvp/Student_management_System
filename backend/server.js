
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");
const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

// ========================================
// 1. JWT SECRET VALIDATION
// ========================================

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.startsWith("CHANGE_ME") ||
  process.env.JWT_SECRET.length < 16
) {
  console.error(
    "JWT_SECRET is missing or too weak. Check backend/.env"
  );
  process.exit(1);
}

// ========================================
// 2. CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("Not allowed by CORS: " + origin)
      );
    },
    credentials: true,
  })
);

// ========================================
// 3. MIDDLEWARE
// ========================================

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.disable("x-powered-by");

// ========================================
// 4. HEALTH CHECK ROUTE
// ========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Management API is running",
  });
});

// ========================================
// 5. AUTHENTICATION ROUTES
// ========================================

app.use("/api/auth", require("./routes/authRoutes"));

// ========================================
// 6. OTHER API ROUTES
// ========================================

app.use("/api/public", require("./routes/publicRoutes"));

app.use("/api/me", require("./routes/meRoutes"));

app.use("/api/students", require("./routes/studentRoutes"));

app.use("/api/courses", require("./routes/courseRoutes"));

app.use("/api/departments", require("./routes/departmentRoutes"));

app.use("/api/announcements", require("./routes/announcementRoutes"));

app.use("/api/notifications", require("./routes/notificationRoutes"));

app.use("/api/contact", require("./routes/contactRoutes"));

app.use("/api/admin", require("./routes/adminRoutes"));

// ========================================
// 7. ERROR HANDLING
// ========================================

// Keep these two middlewares at the bottom.

app.use(notFound);
app.use(errorHandler);

// ========================================
// 8. SERVER CONFIGURATION
// ========================================

const PORT = process.env.PORT || 5000;

// ========================================
// 9. CONNECT DATABASE AND START SERVER
// ========================================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("Student Management Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Frontend: ${allowedOrigins.join(", ")}`);
      console.log("MongoDB: Connected");
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
