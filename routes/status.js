module.exports = (app, database) => {

    /*
    =========================================
    Serverstatus
    GET /status
    =========================================
    */

    app.get("/status", (req, res) => {

        let chatCount = Object.keys(database.chats).length;

        let messageCount = 0;

        for (const chatId in database.chats) {
            messageCount += database.chats[chatId].length;
        }

        res.json({

            status: "online",
            users: Object.keys(database.users).length,
            sessions: Object.keys(database.sessions).length,
            chats: chatCount,
            messages: messageCount,
            version: "0.4"

        });

    });

};