module.exports = (
    app,
    database,
    authMiddleware
) => {


    /*
    =========================================
    RAZR STARTSEITE
    =========================================

    Aufruf:

    /razr?t=TOKEN

    =========================================
    */


    app.get(
        "/razr",
        (req,res)=>{


            const token =
                req.query.t;



            if(!token){

                return res.send(
                    "TOKEN FEHLT"
                );

            }



            res.setHeader(
                "Content-Type",
                "text/html; charset=utf-8"
            );



            res.send(`

<html>

<head>

<title>RAZR</title>

</head>


<body>


<h3>RAZR GATEWAY</h3>


<hr>


<a href="/razr/mail/list?t=${token}">
MAIL</a>


<br><br>


<a href="/razr/status?t=${token}">
STATUS
</a>


<br><br>


Gateway Online


</body>


</html>


            `);



        }
    );


};