const mailAccountServiceFactory =
    require("../services/mailAccountService");


const mailServiceFactory =
    require("../services/mailService");



module.exports = (
    app,
    database,
    authMiddleware
) => {


    const accounts =
        mailAccountServiceFactory(database);


    const mail =
        mailServiceFactory();




    /*
    =========================================
    GMX KONTO SPEICHERN
    =========================================

    POST /mail/account

    Body:

    {
      email,
      password
    }

    =========================================
    */


    app.post(
        "/mail/account",
        authMiddleware,
        (req,res)=>{


            const {
                email,
                password
            } = req.body;



            if(
                !email ||
                !password
            ){

                return res.status(400).json({

                    success:false,

                    error:
                    "email und password fehlen"

                });

            }



            accounts.saveAccount(

                req.user,

                email,

                password

            );



            res.json({

                success:true,

                message:
                "Mailkonto gespeichert"

            });


        }
    );





    /*
    =========================================
    MAIL LISTE
    =========================================

    GET /mail/list

    =========================================
    */


    app.get(
        "/mail/list",
        authMiddleware,
        async(req,res)=>{


            const account =
                accounts.getAccount(
                    req.user
                );



            if(!account){


                return res.status(404).json({

                    success:false,

                    error:
                    "Kein Mailkonto eingerichtet"

                });


            }



            try{


                const mails =
                    await mail.getMails(

                        account.email,

                        account.password

                    );



                res.json({

                    success:true,

                    mails

                });



            }
            catch(err){


                res.status(500).json({

                    success:false,

                    error:
                    err.message

                });


            }


        }
    );






    /*
    =========================================
    MAIL LESEN
    =========================================

    GET /mail/read?uid=123

    =========================================
    */


    app.get(
        "/mail/read",
        authMiddleware,
        async(req,res)=>{


            const {
                uid
            } = req.query;



            if(!uid){


                return res.status(400).json({

                    success:false,

                    error:
                    "uid fehlt"

                });


            }



            const account =
                accounts.getAccount(
                    req.user
                );



            if(!account){

                return res.status(404).json({

                    success:false,

                    error:
                    "Kein Mailkonto eingerichtet"

                });

            }




            try{


                const result =
                    await mail.getMail(

                        account.email,

                        account.password,

                        uid

                    );



                res.json({

                    success:true,

                    mail:result

                });



            }
            catch(err){


                res.status(500).json({

                    success:false,

                    error:
                    err.message

                });


            }


        }
    );







    /*
    =========================================
    MAIL SENDEN
    =========================================

    POST /mail/send

    =========================================
    */


    app.post(
        "/mail/send",
        authMiddleware,
        async(req,res)=>{


            const {
                to,
                subject,
                text
            } = req.body;



            if(
                !to ||
                !subject ||
                !text
            ){


                return res.status(400).json({

                    success:false,

                    error:
                    "to subject text fehlen"

                });


            }




            const account =
                accounts.getAccount(
                    req.user
                );



            if(!account){


                return res.status(404).json({

                    success:false,

                    error:
                    "Kein Mailkonto eingerichtet"

                });


            }




            try{


                const result =
                    await mail.sendMail(

                        account.email,

                        account.password,

                        to,

                        subject,

                        text

                    );



                res.json(result);



            }
            catch(err){


                res.status(500).json({

                    success:false,

                    error:
                    err.message

                });


            }



        }
    );







    /*
    =========================================
    MAIL LÖSCHEN
    =========================================

    POST /mail/delete

    Body:

    {
       uid
    }

    =========================================
    */


    app.post(
        "/mail/delete",
        authMiddleware,
        async(req,res)=>{


            const {
                uid
            } = req.body;



            if(!uid){


                return res.status(400).json({

                    success:false,

                    error:
                    "uid fehlt"

                });


            }



            const account =
                accounts.getAccount(
                    req.user
                );



            if(!account){


                return res.status(404).json({

                    success:false,

                    error:
                    "Kein Mailkonto eingerichtet"

                });


            }




            try{


                const result =
                    await mail.deleteMail(

                        account.email,

                        account.password,

                        uid

                    );



                res.json(result);



            }
            catch(err){


                res.status(500).json({

                    success:false,

                    error:
                    err.message

                });


            }



        }
    );



};