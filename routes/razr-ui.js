module.exports = (
    app,
    database,
    authMiddleware
) => {



    /*
    =========================================
    RAZR HOMESCREEN
    =========================================

    GET

    /razr/ui/home


    Antwort:

    {
      mail:{
        unread:2,
        push:{}
      }
    }

    =========================================
    */


    app.get(
        "/razr/ui/home",
        authMiddleware,
        (req,res)=>{


            const username =
                req.user;



            const unread =
                database.ui.mailUnreadCount[username]
                || 0;



            const push =
                database.push.mail[username]
                || null;




            res.json({

                success:true,


                user:username,


                apps:{


                    mail:{


                        unread,


                        push


                    }


                }



            });



        }
    );






    /*
    =========================================
    MAIL BADGE RESET
    =========================================

    Wird aufgerufen wenn
    Mail App geöffnet wird.


    GET:

    /razr/ui/mail/open

    =========================================
    */


    app.get(
        "/razr/ui/mail/open",
        authMiddleware,
        (req,res)=>{


            const username =
                req.user;



            /*
            Push Badge entfernen
            */


            if(
                database.push.mail[username]
            ){

                delete database.push.mail[username];

            }





            /*
            Unread Counter löschen
            */


            database.ui.mailUnreadCount[username]
                = 0;




            res.json({

                success:true,

                message:
                "Mail Badge zurückgesetzt"

            });


        }
    );







    /*
    =========================================
    RAZR STATUS
    =========================================

    GET:

    /razr/ui/status


    =========================================
    */


    app.get(
        "/razr/ui/status",
        authMiddleware,
        (req,res)=>{


            const username =
                req.user;



            res.json({

                success:true,


                mail:{


                    unread:
                    database.ui.mailUnreadCount[username]
                    || 0,


                    push:
                    database.push.mail[username]
                    || null


                }



            });



        }
    );



};