const jwt = require("jsonwebtoken");

const auth = async (req, res , next) => {
    const token = req.header('x-auth-token');
    if(!token) 
        return res.status(401).json({msg: "No auth token, access denied!"});

    let isverified;
    try {
        isverified = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        res.status(401).json({ msg: "Invalid or expired auth token" });
        return;
    }

    req.user = isverified.id;
    req.token = token;
    next();
}

module.exports = auth;