const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
// const generateData = require("./utils/generatePenduduk");
const seedRoles = require("./utils/roleSeeder");

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Seeder Role
seedRoles();

// generateData();
// Initialize express
const app = express();

// Middleware
const allowedOrigins = [
  "http://localhost:5174",
  "http://localhost:5173",
  "https://dashboard-desa-buah-berak.vercel.app",
  "https://desa-buah-berak.vercel.app",
];
// const allowedOrigins = [
//   "https://dashboard-desa-buah-berak.vercel.app",
//   "https://desa-buah-berak.vercel.app",
// ];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.json({limit: "50mb"}));
app.use(express.urlencoded({limit: "50mb", extended: true}));

// Serve static files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// Routes
app.use("/api/aparatur", require("./routes/aparaturRoutes"));
app.use("/api/dusun", require("./routes/dusunRoutes"));
app.use("/api/penduduk", require("./routes/pendudukRoutes"));
app.use("/api/surat-masuk", require("./routes/suratMasukRoutes"));
app.use("/api/surat-keluar", require("./routes/suratKeluarRoutes"));
app.use("/api/roles", require("./routes/rolesRoutes"));
app.use("/api/roles", require("./routes/rolesRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));

// Base route
app.get("/", (req, res) => {
  res.json({message: "Welcome to Faculty Management API"});
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: err.message || "Server Error",
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
