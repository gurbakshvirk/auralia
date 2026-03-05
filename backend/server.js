const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const passport = require("passport");
const session = require("express-session");

const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoute");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const slideRoutes = require("./routes/slideRoutes");
const adminStatsRoutes = require("./routes/adminStatsRoutes");
const trackVisitor = require("./middleware/trackVisitor");

dotenv.config();

connectDB();

const app = express();

app.use(express.json());

app.use("/uploads", express.static("uploads"));

const allowedOriginsEnv = process.env.FRONTEND_URLS || "http://localhost:3000";
const allowedOrigins = allowedOriginsEnv.split(",");
console.log("Allowed Origins:", allowedOrigins);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    else return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
app.set("trust proxy", 1); 

app.use(session({
  secret: "some_random_secret", 
  resave: false,
  saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());




require("./config/passport"); 

app.use(trackVisitor);


app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/stock", require("./routes/stockRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/adminOrders", require("./routes/adminOrders"));
app.use("/api/cart", cartRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/slides", slideRoutes);
app.use("/api/promo-slider", require("./routes/promoSliderRoutes"));
app.use("/api/admin/stats", adminStatsRoutes);
app.use("/api/analytics", require("./routes/visitorAnalyticsRoutes"));

app.get("/", (req, res) => {
  res.send("Backend API running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
