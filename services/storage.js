const fs = require("fs");
const path = require("path");

const DATABASE_FILE =
    path.join(__dirname, "..", "database.json");


function createEmptyDatabase() {

    return {

        users: {},

        sessions: {},

        mailAccounts: {},

        push: {
            mail: {}
        },

        ui: {
            mailUnreadCount: {}
        }

    };

}


function load() {

    if (!fs.existsSync(DATABASE_FILE)) {

        return createEmptyDatabase();

    }

    try {

        const data =
            fs.readFileSync(
                DATABASE_FILE,
                "utf8"
            );

        const loaded =
            JSON.parse(data);

        /*
        Fehlende Bereiche automatisch ergänzen.
        */

        loaded.users =
            loaded.users || {};

        loaded.sessions =
            loaded.sessions || {};

        loaded.mailAccounts =
            loaded.mailAccounts || {};

        loaded.push =
            loaded.push || {};

        loaded.push.mail =
            loaded.push.mail || {};

        loaded.ui =
            loaded.ui || {};

        loaded.ui.mailUnreadCount =
            loaded.ui.mailUnreadCount || {};

        return loaded;

    }
    catch (err) {

        console.error(
            "DATABASE LOAD ERROR:",
            err.message
        );

        return createEmptyDatabase();

    }

}


function save(database) {

    try {

        /*
        Erst temporär schreiben.
        Danach ersetzen.

        Dadurch ist die Gefahr einer beschädigten
        database.json bei Stromausfall kleiner.
        */

        const temporaryFile =
            DATABASE_FILE + ".tmp";

        fs.writeFileSync(
            temporaryFile,
            JSON.stringify(
                database,
                null,
                2
            ),
            "utf8"
        );

        fs.renameSync(
            temporaryFile,
            DATABASE_FILE
        );

        return true;

    }
    catch (err) {

        console.error(
            "DATABASE SAVE ERROR:",
            err.message
        );

        return false;

    }

}


module.exports = {

    load,

    save

};