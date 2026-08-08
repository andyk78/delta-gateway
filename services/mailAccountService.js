const storage =
    require("./storage");


module.exports = (database) => {

    return {


        /*
        =========================================
        MAILKONTO SPEICHERN
        =========================================
        */

        saveAccount(
            username,
            email,
            password
        ) {

            database.mailAccounts[
                username
            ] = {

                email,

                password,

                created:
                    new Date()
                        .toISOString()

            };


            storage.save(
                database
            );


            return true;

        },


        /*
        =========================================
        MAILKONTO HOLEN
        =========================================
        */

        getAccount(username) {

            return (
                database.mailAccounts[
                    username
                ]
                ||
                null
            );

        },


        /*
        =========================================
        MAILKONTO LÖSCHEN
        =========================================
        */

        deleteAccount(username) {

            if (
                !database.mailAccounts[
                    username
                ]
            ) {

                return false;

            }


            delete database.mailAccounts[
                username
            ];


            storage.save(
                database
            );


            return true;

        }

    };

};