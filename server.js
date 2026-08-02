require("dotenv").config();

const express = require("express");

const database = require("./database");

const authMiddlewareFactory = require("./middleware/authMiddleware");

const authRoutes = require("./routes/auth");
const mailRoutes = require("./routes/mail");
const razrMailRoutes = require("./routes/razr-mail");
const razrUiRoutes = require("./routes/razr-ui");
const razrHomeRoutes =
require("./routes/razr-home");
const mailWatcherFactory = require("./services/mailWatcher");


const app = express();

const PORT = process.env.PORT || 3000;


/*
=========================================
EXPRESS SETUP
=========================================
*/

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


/*
=========================================
MIDDLEWARE
=========================================
*/

const authMiddleware = authMiddlewareFactory(database);


/*
=========================================
ROUTES
=========================================
*/

authRoutes(
    app,
    database
);


mailRoutes(
    app,
    database,
    authMiddleware
);


razrMailRoutes(
    app,
    database,
    authMiddleware
);


razrUiRoutes(
    app,
    database,
    authMiddleware
);

razrHomeRoutes(
    app,
    database,
    authMiddleware
);




/*
=========================================
MAIL WATCHER
=========================================
*/

const watcher = mailWatcherFactory(database);

watcher.start();



/*
=========================================
HEALTH CHECK
=========================================
*/

app.get("/", (req, res) => {

    res.json({

        success: true,
        message: "RAZR Gateway running"

    });

});



/*
=========================================
SERVER START
=========================================
*/

app.listen(PORT, () => {

    console.log(
        "RAZR Gateway gestartet auf Port",
        PORT
    );

});