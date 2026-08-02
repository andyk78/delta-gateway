const mailServiceFactory = require("./mailService");
const mailAccountServiceFactory = require("./mailAccountService");


module.exports = (database) => {


    const mailService = mailServiceFactory();

    const accounts =
        mailAccountServiceFactory(database);



    let running = false;

    let timer = null;



    const interval = 30000;



    /*
    =========================================
    START WATCHER
    =========================================
    */


    async function start() {


        if (running) {

            console.log(
                "MAIL WATCHER ALREADY RUNNING"
            );

            return;

        }


        running = true;


        console.log(
            "MAIL WATCHER STARTED - interval:",
            interval
        );



        timer = setInterval(
            check,
            interval
        );


        await check();


    }




    /*
    =========================================
    CHECK MAILS
    =========================================
    */


    async function check() {


        const users =
            Object.keys(
                database.mailAccounts
            );



        for (const username of users) {


            try {


                const account =
                    accounts.getAccount(
                        username
                    );



                if(!account){

                    continue;

                }



                const mails =
                    await mailService.getMails(
                        account.email,
                        account.password
                    );



                if(
                    !mails ||
                    mails.length === 0
                ){

                    continue;

                }



                const latest =
                    mails[0];



                const old =
                    database.push.mail[username];



                /*
                neue Mail erkannt
                */


                if(
                    !old ||
                    old.uid !== latest.uid
                ){



                    database.push.mail[username] = {


                        uid:
                            latest.uid,


                        subject:
                            latest.subject,


                        from:
                            latest.from,


                        time:
                            new Date()
                            .toISOString()


                    };



                    if(
                        !database.ui.mailUnreadCount[username]
                    ){

                        database.ui.mailUnreadCount[username]
                            = 0;

                    }



                    database.ui.mailUnreadCount[username]++;



                    console.log(

                        "NEW MAIL:",
                        username,
                        latest.subject

                    );


                }



            }
            catch(err){


                console.log(

                    "MAIL WATCHER ERROR:",
                    err.message

                );


            }


        }


    }





    /*
    =========================================
    STOP
    =========================================
    */


    function stop(){


        if(timer){

            clearInterval(timer);

        }


        running=false;


        console.log(
            "MAIL WATCHER STOPPED"
        );


    }



    return {


        start,

        stop,

        check


    };


};