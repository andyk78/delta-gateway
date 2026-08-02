module.exports = (database) => {

    return {

        sendMessage(from, to, text) {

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

            return { chatId, message };

        },

        getHistory(user1, user2) {

            const chatId = [user1, user2].sort().join("_");

            return {

                chatId,
                messages: database.chats[chatId] || []

            };

        },

        pollMessages(username) {

            let result = [];

            for (const chatId in database.chats) {

                for (const msg of database.chats[chatId]) {

                    if (msg.to === username && !msg.delivered) {

                        result.push(msg);

                        msg.delivered = true;

                    }

                }

            }

            return result;

        }

    };

};