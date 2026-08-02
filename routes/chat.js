module.exports = (app, database, authMiddleware) => {

    /*
    =========================================
    MESSAGE SENDEN
    POST /send
    =========================================
    */

    app.post("/send", (req, res) => {

        const { from, to, text } = req.body;

        if (!from || !to || !text) {

            return res.status(400).json({
                success: false,
                error: "from, to und text sind erforderlich"
            });

        }

        const chatId = [from, to].sort().join("_");

        if (!database.chats[chatId]) {

            database.chats[chatId] = [];

        }

        const message = {

            id: database.chats[chatId].length + 1,
            from,
            to,
            text,
            time: new Date().toISOString(),
            delivered: false

        };

        database.chats[chatId].push(message);

        res.json({
            success: true,
            chatId,
            message
        });

    });


    /*
    =========================================
    CHAT HISTORY
    GET /history
    =========================================
    */

    app.get("/history", (req, res) => {

        const { user1, user2 } = req.query;

        if (!user1 || !user2) {

            return res.status(400).json({
                success: false,
                error: "user1 und user2 fehlen"
            });

        }

        const chatId = [user1, user2].sort().join("_");

        res.json({
            success: true,
            chatId,
            messages: database.chats[chatId] || []
        });

    });


    /*
    =========================================
    POLLING (WICHTIG FÜR ASHA 210)
    GET /poll
    =========================================
    */

app.get("/poll", authMiddleware, (req, res) => {

    const username = req.user;

    let result = [];

    for (const chatId in database.chats) {

        for (const msg of database.chats[chatId]) {

            if (msg.to === username && !msg.delivered) {

                result.push(msg);

                msg.delivered = true;

            }

        }

    }

    res.json({
        success: true,
        messages: result
    });

});

};