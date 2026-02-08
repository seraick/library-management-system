require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const borrowRoutes = require("./routes/borrowRoutes");
const userRoutes = require("./routes/userRoutes");
const statsRoutes = require("./routes/statsRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/livres", bookRoutes);
app.use("/api/emprunts", borrowRoutes);
app.use("/api/utilisateurs", userRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/paiements", paymentRoutes);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/index.html"));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/index.html"));
});

app.get("/register.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/register.html"));
});

app.get("/login.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/login.html"));
});

app.get("/user-dashboard.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/user-dashboard.html"));
});

app.get("/admin-dashboard.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/admin-dashboard.html"));
});

app.get("/search.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/search.html"));
});

app.get("/contact.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/contact.html"));
});

// Pages de paiement
app.get("/subscription.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/subscription.html"));
});

app.get("/payment.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/payment.html"));
});

app.get("/payment-success.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/payment-success.html"));
});

app.get("/payment-cancel.html", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/payment-cancel.html"));
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Une erreur est survenue",
    error:
      process.env.NODE_ENV === "development" ? err.message : "Erreur serveur",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📚 Système de gestion de bibliothèque`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV || "development"}`);
});

module.exports = app;
