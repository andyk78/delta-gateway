const { v4: uuidv4 } = require("uuid");


module.exports = (app, database) => {


    /*
    =========================================
    REGISTER
    =========================================
    
    POST /auth/register

    Body:

    {
        "username":"test",
        "password":"1234"
    }

    =========================================
    */


    app.post("/auth/register", (req, res) => {


        const {
            username,
            password
        } = req.body;



        if (!username || !password) {

            return res.status(400).json({

                success:false,
                error:"username und password fehlen"

            });

        }



        if (database.users[username]) {

            return res.status(409).json({

                success:false,
                error:"Benutzer existiert bereits"

            });

        }



        database.users[username] = {

            password,
            created: new Date().toISOString()

        };



        res.json({

            success:true,
            message:"Benutzer erstellt"

        });


    });



    /*
    =========================================
    LOGIN
    =========================================

    POST /auth/login


    Body:

    {
        "username":"test",
        "password":"1234"
    }


    Antwort:

    {
        token:"..."
    }


    =========================================
    */


    app.post("/auth/login", (req,res)=>{


        const {
            username,
            password
        } = req.body;



        const user = database.users[username];



        if (!user || user.password !== password) {


            return res.status(401).json({

                success:false,
                error:"Login fehlgeschlagen"

            });

        }



        const token = uuidv4();



        database.sessions[token] = {

            username,
            created: new Date().toISOString()

        };



        res.json({

            success:true,
            token

        });


    });



    /*
    =========================================
    LOGOUT
    =========================================

    POST /auth/logout

    =========================================
    */


    app.post("/auth/logout",(req,res)=>{


        const token =
            req.headers.authorization?.replace(
                "Bearer ",
                ""
            )
            ||
            req.query.token;



        if(token){

            delete database.sessions[token];

        }



        res.json({

            success:true,
            message:"Logout"

        });


    });


};