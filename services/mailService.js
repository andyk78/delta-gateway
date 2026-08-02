const { ImapFlow } = require("imapflow");
const nodemailer = require("nodemailer");
const { simpleParser } = require("mailparser");

module.exports = () => {

    /*
    =========================================
    IMAP VERBINDUNG
    =========================================
    */

    async function createImap(email, password) {

        const client = new ImapFlow({

            host: "imap.gmx.net",
            port: 993,
            secure: true,

            auth: {

                user: email,
                pass: password

            },

            logger: false

        });

        await client.connect();

        return client;

    }


    /*
    =========================================
    MAILLISTE
    =========================================
    */

    async function getMails(email, password) {

        const client =
            await createImap(
                email,
                password
            );

        const mails = [];

        try {

            const lock =
                await client.getMailboxLock(
                    "INBOX"
                );

            try {

                const mailbox =
                    client.mailbox;

                const start =
                    Math.max(
                        1,
                        mailbox.exists - 30
                    );

                for await (

                    const message of client.fetch(

                        `${start}:*`,

                        {

                            envelope: true,
                            uid: true

                        }

                    )

                ) {

                    mails.push({

                        uid:
                            message.uid,

                        subject:
                            message.envelope.subject ||
                            "(kein Betreff)",

                        from:
                            message.envelope.from?.[0]?.address ||
                            "",

                        date:
                            message.envelope.date

                    });

                }

            }

            finally {

                lock.release();

            }

        }

        finally {

            await client.logout();

        }

        mails.sort(

            (a, b) => b.uid - a.uid

        );

        return mails;

    }



    /*
    =========================================
    MAIL LESEN
    =========================================
    */

    async function getMail(

        email,
        password,
        uid

    ) {

        const client =
            await createImap(
                email,
                password
            );

        try {

            const lock =
                await client.getMailboxLock(
                    "INBOX"
                );

            try {

                const message =
                    await client.fetchOne(

                        uid,

                        {

                            envelope: true,
                            source: true

                        },

                        {

                            uid: true

                        }

                    );

                if (!message) {

                    return null;

                }

                const parsed =
                    await simpleParser(
                        message.source
                    );

                let body = "";

                if (parsed.text) {

                    body = parsed.text;

                }

                else if (parsed.html) {

                    body =
                        parsed.html
                            .replace(/<br\s*\/?>/gi, "\n")
                            .replace(/<\/p>/gi, "\n\n")
                            .replace(/<[^>]*>/g, "");

                }

                body =
                    body
                        .replace(/\r/g, "")
                        .replace(/\n{3,}/g, "\n\n")
                        .trim();

                return {

                    uid,

                    subject:
                        parsed.subject ||
                        "",

                    from:
                        parsed.from?.text ||
                        "",

                    date:
                        parsed.date,

                    raw:
                        body

                };

            }

            finally {

                lock.release();

            }

        }

        finally {

            await client.logout();

        }

    }




    /*
    =========================================
    MAIL SENDEN
    =========================================
    */

    async function sendMail(

        email,
        password,
        to,
        subject,
        text

    ) {

        const transporter =
            nodemailer.createTransport({

                host: "mail.gmx.net",

                port: 465,

                secure: true,

                auth: {

                    user: email,

                    pass: password

                }

            });

        await transporter.sendMail({

            from: email,

            to: to,

            subject: subject,

            text: text

        });

        return {

            success: true,

            message: "Mail gesendet"

        };

    }



    /*
    =========================================
    MAIL LÖSCHEN
    =========================================
    */

    async function deleteMail(

        email,
        password,
        uid

    ) {

        const client =
            await createImap(
                email,
                password
            );

        try {

            const lock =
                await client.getMailboxLock(
                    "INBOX"
                );

            try {

                await client.messageFlagsAdd(

                    uid,

                    [
                        "\\Deleted"
                    ],

                    {
                        uid: true
                    }

                );

                await client.messageExpunge(

                    uid,

                    {
                        uid: true
                    }

                );

            }

            finally {

                lock.release();

            }

        }

        finally {

            await client.logout();

        }

        return {

            success: true,

            message: "Mail gelöscht"

        };

    }



    /*
    =========================================
    EXPORT
    =========================================
    */

    return {

        getMails,

        getMail,

        sendMail,

        deleteMail

    };

};