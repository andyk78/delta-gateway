const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Gateway läuft.");
});

app.listen(3000, () => {
    console.log("Gateway gestartet.");
});