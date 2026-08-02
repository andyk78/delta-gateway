module.exports = (accounts) => {

    return (req, res, next) => {

        const token = req.query.t;

        if (!token) {
            return res.status(401).send("ERR|NO_TOKEN");
        }

        const account = accounts.getAccount(token);

        if (!account) {
            return res.status(401).send("ERR|INVALID_TOKEN");
        }

        req.user = token;
        next();

    };

};