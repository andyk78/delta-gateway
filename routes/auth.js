const crypto = require("crypto");
const storage = require("../services/storage");


module.exports = (app, database) => {


    /*
    =========================================
    REGISTER
    =========================================
    */

    app.post(
        "/auth/register",
        (req, res) => {

            const {
                username,
                password
            } = req.body;


            if (!username || !password) {

                return res
                    .status(400)
                    .json({

                        success: false,

                        error:
                            "username und password fehlen"

                    });

            }


            if (database.users[username]) {

                return res
                    .status(409)
                    .json({

                        success: false,

                        error:
                            "Benutzer existiert bereits"

                    });

            }


            database.users[username] = {

                password,

                created:
                    new Date().toISOString()

            };


            storage.save(database);


            res.json({

                success: true,

                message:
                    "Benutzer erstellt"

            });

        }
    );


    /*
    =========================================
    LOGIN
    =========================================
    */

    app.post(
        "/auth/login",
        (req, res) => {

            const {
                username,
                password
            } = req.body;


            const user =
                database.users[username];


            if (
                !user ||
                user.password !== password
            ) {

                return res
                    .status(401)
                    .json({

                        success: false,

                        error:
                            "Login fehlgeschlagen"

                    });

            }


            /*
            Vorhandene Session suchen.

            Dadurch erhält derselbe Benutzer
            nach einem erneuten Login möglichst
            denselben Token.
            */

            let token = null;


            for (
                const existingToken
                in database.sessions
            ) {

                const session =
                    database.sessions[
                        existingToken
                    ];


                if (
                    session.username ===
                    username
                ) {

                    token =
                        existingToken;

                    break;

                }

            }


            /*
            Nur wenn noch kein Token existiert,
            wird ein neuer erzeugt.
            */

            if (!token) {

                token =
                    crypto.randomUUID();


                database.sessions[token] = {

                    username,

                    created:
                        new Date()
                            .toISOString()

                };

            }


            database.sessions[token].lastSeen =
                new Date().toISOString();


            storage.save(database);


            res.json({

                success: true,

                token

            });

        }
    );


    /*
    =========================================
    LOGOUT
    =========================================
    */

    app.post(
        "/auth/logout",
        (req, res) => {

            let token = null;


            const authorization =
                req.headers.authorization;


            if (
                authorization &&
                authorization.startsWith(
                    "Bearer "
                )
            ) {

                token =
                    authorization.substring(7);

            }


            if (
                !token &&
                req.query.token
            ) {

                token =
                    req.query.token;

            }


            if (token) {

                delete database.sessions[
                    token
                ];

                storage.save(database);

            }


            res.json({

                success: true,

                message:
                    "Logout"

            });

        }
    );

};