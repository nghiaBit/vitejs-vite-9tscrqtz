const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();
const port = process.env.PORT || 8081;

app.use(cors());
app.use(express.json());

app.use("/images", express.static(path.join(__dirname, "images")));

app.use("/admin", AdminRouter);
app.use("/api/admin", AdminRouter);

app.use("/user", UserRouter);
app.use("/api/user", UserRouter);

app.use("/api/photo", PhotoRouter);
app.use("/photo", PhotoRouter);
app.use("/", PhotoRouter);

app.get("/", (req, res) => {
  res.send({ message: "Photo Sharing API server running" });
});

async function startServer() {
  try {
    await dbConnect();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
