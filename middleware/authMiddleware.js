module.exports = (database) => {


    return function authMiddleware(req, res, next) {


        /*
        =========================================
        TOKEN AUSLESEN
        =========================================

        Unterstützt:

        Header:
        Authorization: Bearer TOKEN

        Query:
        ?token=TOKEN

        =========================================
        */


        let token = null;


        const authHeader = req.headers.authorization;


        if (authHeader) {

            if (authHeader.startsWith("Bearer ")) {

                token = authHeader.substring(7);

            } else {

                token = authHeader;

            }

        }


        if (!token && req.query.token) {

            token = req.query.token;

        }



        /*
        =========================================
        TOKEN PRÜFEN
        =========================================
        */


        if (!token) {

            return res.status(401).json({

                success: false,
                error: "Token fehlt"

            });

        }



        const session = database.sessions[token];


        if (!session) {

            return res.status(401).json({

                success: false,
                error: "Ungültiger Token"

            });

        }



        /*
        =========================================
        USER SETZEN
        =========================================
        */


        req.user = session.username;


        next();

    };

};