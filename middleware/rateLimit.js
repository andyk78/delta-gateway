const hits = {};

module.exports = (limit = 30, windowMs = 60000) => {

    return (req, res, next) => {

        const ip = req.ip || "unknown";
        const now = Date.now();

        if (!hits[ip]) {
            hits[ip] = [];
        }

        hits[ip] = hits[ip].filter(t => now - t < windowMs);

        if (hits[ip].length >= limit) {
            return res.status(429).send("ERR|RATE_LIMIT");
        }

        hits[ip].push(now);

        next();

    };

};