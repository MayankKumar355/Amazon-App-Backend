
const jwt = require("jsonwebtoken");
const User = require("../model/user");

const admin = async (req, res, next) => {
    try {
        const token = req.header("x-auth-token");
        if(!token)
            return res.status(401).json({msg: 'No auth token, access denied!'});            
        
        let isVerified;
        try {
            isVerified = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({ msg: "Invalid or expired auth token" });
        }
        

        const user = await User.findById(isVerified.id);

        if (!user || user.type !== "admin") {
            return res.status(401).json({msg : 'you are not an admin!'});
        }

        req.user = isVerified.id;
        req.token = token;
        next();


    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

module.exports = admin;

