const mailServiceFactory = require("./mailService");
const mailAccountServiceFactory = require("./mailAccountService");
const storage = require("./storage");

module.exports = (database) => {

    const mailService = mailServiceFactory();
    const accounts = mailAccountServiceFactory(database);

    let running = false;
    let timer = null;

    const interval = 30000;

    /*
    =========================================
    WATCHER-STATE VORBEREITEN
    =========================================
    */

    if (!database.mailWatcherState) {
        database.mailWatcherState = {};
    }


    /*
    =========================================
    START WATCHER
    =========================================
    */

    async function start() {

        if (running) {
            console.log("MAIL WATCHER ALREADY RUNNING");
            return;
        }

        running = true;

        console.log(
            "MAIL WATCHER STARTED - interval:",
            interval
        );

        /*
        Direkt beim Start prüfen.
        */

        await check();

        timer = setInterval(
            check,
            interval
        );
    }


    /*
    =========================================
    MAILS PRÜFEN
    =========================================
    */

    async function check() {

        const users =
            Object.keys(
                database.mailAccounts || {}
            );

        for (const username of users) {

            try {

                const account =
                    accounts.getAccount(
                        username
                    );

                if (!account) {
                    continue;
                }

                const mails =
                    await mailService.getMails(
                        account.email,
                        account.password
                    );

                if (
                    !mails ||
                    mails.length === 0
                ) {
                    continue;
                }

                /*
                getMails() liefert bereits:
                neueste Mail zuerst.
                */

                const latest =
                    mails[0];

                const previousUid =
                    database.mailWatcherState[
                        username
                    ]?.lastUid;


                /*
                =========================================
                ERSTER START
                =========================================

                Wenn noch keine UID gespeichert ist,
                merken wir nur die aktuelle Mail.

                Sie wird NICHT als neue Mail gemeldet.
                =========================================
                */

                if (!previousUid) {

                    database.mailWatcherState[
                        username
                    ] = {

                        lastUid:
                            latest.uid,

                        updated:
                            new Date()
                                .toISOString()

                    };

                    storage.save(database);

                    console.log(
                        "MAIL WATCHER INITIALIZED:",
                        username,
                        latest.uid
                    );

                    continue;
                }


                /*
                =========================================
                NEUE MAIL
                =========================================
                */

                if (
                    Number(latest.uid) >
                    Number(previousUid)
                ) {

                    database.push.mail[
                        username
                    ] = {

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


                    if (
                        !database.ui
                    ) {
                        database.ui = {};
                    }

                    if (
                        !database.ui.mailUnreadCount
                    ) {
                        database.ui.mailUnreadCount = {};
                    }


                    database.ui.mailUnreadCount[
                        username
                    ] =
                        (
                            database.ui
                                .mailUnreadCount[
                                    username
                                ]
                            || 0
                        )
                        + 1;


                    /*
                    Neue UID merken
                    */

                    database.mailWatcherState[
                        username
                    ] = {

                        lastUid:
                            latest.uid,

                        updated:
                            new Date()
                                .toISOString()

                    };


                    storage.save(database);


                    console.log(
                        "NEW MAIL:",
                        username,
                        latest.subject
                    );

                }

            }
            catch (err) {

                console.log(
                    "MAIL WATCHER ERROR:",
                    err.message
                );

            }

        }

    }


    /*
    =========================================
    STOP WATCHER
    =========================================
    */

    function stop() {

        if (timer) {

            clearInterval(timer);

            timer = null;

        }

        running = false;

        console.log(
            "MAIL WATCHER STOPPED"
        );

    }


    /*
    =========================================
    STATUS
    =========================================
    */

    function isRunning() {

        return running;

    }


    return {

        start,

        stop,

        check,

        isRunning

    };

};