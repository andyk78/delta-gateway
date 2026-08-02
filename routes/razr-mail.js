const mailAccountService = require("../services/mailAccountService");
const mailService = require("../services/mailService");

module.exports = (app, database) => {

    const accounts = mailAccountService(database);
    const mail = mailService();

    const PAGE_SIZE = 5;

    /*
    =========================================
    HTML-ZEICHEN MASKIEREN
    =========================================
    */

    function escapeHtml(value) {

        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }

    /*
    =========================================
    SESSION UND MAILKONTO PRÜFEN
    =========================================
    */

    function getAccountFromToken(token) {

        if (!token) {
            return {
                error: "TOKEN FEHLT"
            };
        }

        const session = database.sessions?.[token];

        if (!session) {
            return {
                error: "TOKEN UNGUELTIG"
            };
        }

        const account = accounts.getAccount(
            session.username
        );

        if (!account) {
            return {
                error: "KEIN MAILKONTO"
            };
        }

        return {
            session,
            account
        };

    }

    /*
    =========================================
    RAZR MAIL LISTE
    =========================================

    /razr/mail/list?t=TOKEN&page=1
    =========================================
    */

    app.get("/razr/mail/list", async (req, res) => {

        const token = req.query.t;

        const auth = getAccountFromToken(token);

        if (auth.error) {
            return res.send(auth.error);
        }

        const account = auth.account;

        let page = parseInt(
            req.query.page || "1",
            10
        );

        if (!Number.isFinite(page) || page < 1) {
            page = 1;
        }

        try {

            const mails = await mail.getMails(
                account.email,
                account.password
            );

            const start =
                (page - 1) * PAGE_SIZE;

            const pageMails =
                mails.slice(
                    start,
                    start + PAGE_SIZE
                );

            let html = `
<html>
<head>
<meta charset="utf-8">
<title>RAZR Mail</title>
</head>

<body>

<h3>INBOX</h3>
`;

            if (pageMails.length === 0) {

                html += `
Keine Mails
<br><br>
`;

            }

            pageMails.forEach((message, index) => {

                let subject =
                    message.subject ||
                    "(kein Betreff)";

                if (subject.length > 30) {
                    subject =
                        subject.substring(0, 30) +
                        "...";
                }

                html += `
<a href="/razr/mail/read?t=${encodeURIComponent(token)}&uid=${encodeURIComponent(message.uid)}">
${start + index + 1}. ${escapeHtml(subject)}
</a>
<br>
`;

            });

            html += `
<hr>
`;

            if (page > 1) {

                html += `
<a href="/razr/mail/list?t=${encodeURIComponent(token)}&page=${page - 1}">
ZURUECK
</a>
<br>
`;

            }

            if (
                start + PAGE_SIZE <
                mails.length
            ) {

                html += `
<a href="/razr/mail/list?t=${encodeURIComponent(token)}&page=${page + 1}">
WEITER
</a>
<br>
`;

            }

            html += `
<br>

<a href="/razr/mail/list?t=${encodeURIComponent(token)}&page=${page}">
AKTUALISIEREN
</a>

<br><br>

<a href="/razr/mail/send?t=${encodeURIComponent(token)}">
NEUE MAIL
</a>

<br><br>

<a href="/razr?t=${encodeURIComponent(token)}">
HOME
</a>

</body>
</html>
`;

            res.setHeader(
                "Content-Type",
                "text/html; charset=utf-8"
            );

            res.send(html);

        } catch (err) {

            console.error(
                "RAZR Inbox Fehler:",
                err
            );

            res.send(
                "IMAP FEHLER: " +
                err.message
            );

        }

    });

    /*
    =========================================
    RAZR MAIL LESEN
    =========================================

    /razr/mail/read?t=TOKEN&uid=123
    =========================================
    */

    app.get("/razr/mail/read", async (req, res) => {

        const token = req.query.t;
        const uid = req.query.uid;

        if (!uid) {
            return res.send("UID FEHLT");
        }

        const auth = getAccountFromToken(token);

        if (auth.error) {
            return res.send(auth.error);
        }

        const session = auth.session;
        const account = auth.account;

        try {

            const message = await mail.getMail(
                account.email,
                account.password,
                uid
            );

            if (!message) {
                return res.send(
                    "MAIL NICHT GEFUNDEN"
                );
            }

            /*
            Push-Hinweis zurücksetzen,
            falls genau diese Mail geöffnet wurde.
            */

            if (
                database.push?.mail?.[session.username] &&
                String(
                    database.push.mail[
                        session.username
                    ].uid
                ) === String(uid)
            ) {

                delete database.push.mail[
                    session.username
                ];

            }

            /*
            Aktuellen Zähler zurücksetzen.
            */

            if (
                database.ui?.mailUnreadCount
            ) {

                database.ui.mailUnreadCount[
                    session.username
                ] = 0;

            }

            /*
            WICHTIGE KORREKTUR:
            mailService liefert den Text als "raw".
            */

            const body = escapeHtml(
                message.raw || ""
            );

            const subject = escapeHtml(
                message.subject ||
                "(kein Betreff)"
            );

            const from = escapeHtml(
                message.from ||
                "(unbekannt)"
            );

            const date = message.date
                ? escapeHtml(
                    new Date(
                        message.date
                    ).toLocaleString("de-DE")
                )
                : "";

            let html = `
<html>
<head>
<meta charset="utf-8">
<title>Mail</title>
</head>

<body>

<h3>${subject}</h3>

<b>VON:</b>
<br>
${from}
`;

            if (date) {

                html += `
<br><br>
<b>DATUM:</b>
<br>
${date}
`;

            }

            html += `
<hr>

<pre style="white-space: pre-wrap;">${body}</pre>

<hr>

<a href="/razr/mail/list?t=${encodeURIComponent(token)}">
ZURUECK
</a>

<br><br>

<a href="/razr/mail/delete?t=${encodeURIComponent(token)}&uid=${encodeURIComponent(uid)}">
LOESCHEN
</a>

</body>
</html>
`;

            res.setHeader(
                "Content-Type",
                "text/html; charset=utf-8"
            );

            res.send(html);

        } catch (err) {

            console.error(
                "RAZR Lesen Fehler:",
                err
            );

            res.send(
                "LESEN FEHLER: " +
                err.message
            );

        }

    });

    /*
    =========================================
    FORMULAR: MAIL SENDEN
    =========================================

    GET /razr/mail/send?t=TOKEN
    =========================================
    */

    app.get("/razr/mail/send", (req, res) => {

        const token = req.query.t;

        const auth = getAccountFromToken(token);

        if (auth.error) {
            return res.send(auth.error);
        }

        res.setHeader(
            "Content-Type",
            "text/html; charset=utf-8"
        );

        res.send(`
<html>
<head>
<meta charset="utf-8">
<title>Neue Mail</title>
</head>

<body>

<h3>NEUE MAIL</h3>

<form
    method="post"
    action="/razr/mail/send?t=${encodeURIComponent(token)}"
>

Empfaenger:
<br>
<input
    type="text"
    name="to"
    size="24"
>

<br><br>

Betreff:
<br>
<input
    type="text"
    name="subject"
    size="24"
>

<br><br>

Text:
<br>
<textarea
    name="text"
    rows="8"
    cols="24"
></textarea>

<br><br>

<input
    type="submit"
    value="SENDEN"
>

</form>

<br>

<a href="/razr/mail/list?t=${encodeURIComponent(token)}">
ZURUECK
</a>

<br><br>

<a href="/razr?t=${encodeURIComponent(token)}">
HOME
</a>

</body>
</html>
`);

    });

    /*
    =========================================
    MAIL SENDEN
    =========================================

    POST /razr/mail/send?t=TOKEN
    =========================================
    */

    app.post("/razr/mail/send", async (req, res) => {

        const token = req.query.t;

        const auth = getAccountFromToken(token);

        if (auth.error) {
            return res.send(auth.error);
        }

        const account = auth.account;

        const {
            to,
            subject,
            text
        } = req.body;

        if (!to || !subject || !text) {

            return res.send(
                "DATEN FEHLEN"
            );

        }

        try {

            await mail.sendMail(
                account.email,
                account.password,
                to,
                subject,
                text
            );

            res.setHeader(
                "Content-Type",
                "text/html; charset=utf-8"
            );

            res.send(`
<html>
<head>
<meta charset="utf-8">
<title>Mail gesendet</title>
</head>

<body>

<h3>MAIL GESENDET</h3>

<a href="/razr/mail/list?t=${encodeURIComponent(token)}">
ZURUECK ZUR INBOX
</a>

<br><br>

<a href="/razr/mail/send?t=${encodeURIComponent(token)}">
WEITERE MAIL
</a>

</body>
</html>
`);

        } catch (err) {

            console.error(
                "RAZR Senden Fehler:",
                err
            );

            res.send(
                "SENDEN FEHLER: " +
                err.message
            );

        }

    });

    /*
    =========================================
    MAIL LÖSCHEN
    =========================================

    /razr/mail/delete?t=TOKEN&uid=123
    =========================================
    */

    app.get("/razr/mail/delete", async (req, res) => {

        const token = req.query.t;
        const uid = req.query.uid;

        if (!uid) {
            return res.send("UID FEHLT");
        }

        const auth = getAccountFromToken(token);

        if (auth.error) {
            return res.send(auth.error);
        }

        const account = auth.account;

        try {

            await mail.deleteMail(
                account.email,
                account.password,
                uid
            );

            res.setHeader(
                "Content-Type",
                "text/html; charset=utf-8"
            );

            res.send(`
<html>
<head>
<meta charset="utf-8">
<title>Mail geloescht</title>
</head>

<body>

<h3>MAIL GELOESCHT</h3>

<a href="/razr/mail/list?t=${encodeURIComponent(token)}">
ZURUECK ZUR INBOX
</a>

</body>
</html>
`);

        } catch (err) {

            console.error(
                "RAZR Loeschen Fehler:",
                err
            );

            res.send(
                "LOESCHEN FEHLER: " +
                err.message
            );

        }

    });

};