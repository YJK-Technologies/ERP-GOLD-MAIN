

// app.js
const express = require("express");
const cors = require("cors");
const dataRoutes = require("./routes/dataRoutes");
const app = express();
const PORT = 5499;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({
    limit: '50mb',
    extended: true
}));
app.use("/", dataRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.use("/items",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static("D:\\yjk_uploads\\items")
);