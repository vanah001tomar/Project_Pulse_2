const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const swaggerUi = require("swagger-ui-express");
const env = require("./config/env");
const themeRoutes = require("./routes/themeRoutes");
const featureRoutes = require("./routes/featureRoutes");
const suggestionRoutes = require("./routes/suggestionRoutes");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/userRoutes");
const { swaggerSpec } = require("./docs/swagger");
const errorHandler = require("./middlewares/errorHandler");
const notFound = require("./middlewares/notFound");

const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: env.frontendOrigin,
    credentials: true,
  })
);
app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/themes", themeRoutes);
app.use("/epics/:epicId/features", featureRoutes);
app.use("/suggestions", suggestionRoutes);
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
