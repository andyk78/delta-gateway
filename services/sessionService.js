const crypto = require("crypto");

module.exports = (database) => {

    return {

        createSession(username) {

            const token = crypto.randomUUID();

            database.sessions[token] = {

                token,
                username,
                loginTime: new Date().toISOString()

            };

            return token;

        },

        getSession(token) {

            return database.sessions[token] || null;

        }

    };

};