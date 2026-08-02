module.exports = (database) => {


    return {


        /*
        =========================================
        MAILKONTO SPEICHERN
        =========================================

        username:
            interner Benutzer

        email:
            GMX Adresse

        password:
            GMX Passwort

        =========================================
        */


        saveAccount(
            username,
            email,
            password
        ) {


            database.mailAccounts[username] = {


                email,

                password,

                created:
                    new Date().toISOString()


            };


            return true;

        },



        /*
        =========================================
        MAILKONTO HOLEN
        =========================================
        */


        getAccount(username) {


            return database.mailAccounts[username]
                || null;


        },



        /*
        =========================================
        MAILKONTO LÖSCHEN
        =========================================
        */


        deleteAccount(username) {


            if (
                database.mailAccounts[username]
            ) {

                delete database.mailAccounts[username];

                return true;

            }


            return false;


        }



    };


};