const fs = require("fs");

const FILE = "./database.json";

function load() {

    if (!fs.existsSync(FILE)) {

        return {
            users: {},
            sessions: {},
            chats: {},
            mailAccounts: {}
        };

    }

    return JSON.parse(fs.readFileSync(FILE, "utf-8"));

}

function save(db) {

    fs.writeFileSync(FILE, JSON.stringify(db, null, 2));

}

module.exports = { load, save };