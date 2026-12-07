const express = require("express");
const User = require("../model/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("../middlewares/auth");

const authRouter = express.Router();




// Sign Up Route
authRouter.post("/api/signup", async (req, res) => {
    try {

        let {name, email, password} = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({ msg: "Name, email, and password are required" });
        }

        name = name.trim();
        email = email.trim().toLowerCase();

        if (!name) {
            return res.status(400).json({ msg: "Name is required" });
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({msg: "User with same email already exists"});
        }

        if(password.length < 6){
            return res.status(400).json({msg : "Password must have at least 6 characters"});
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        let user = User({
            email, password : hashedPassword, name,
        })

        user = await user.save();
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            type: user.type,
        });

    } catch (e) {
        res.status(500).json({msg : `${e.message}`});
    }

})


// Sign in Route
authRouter.post('/api/signin', async (req, res ) => {
    try {
        let {email, password} = req.body || {};

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ msg: "Email and password are required" });
        }

        email = email.trim().toLowerCase();

        const user = await User.findOne({email}).select("+password");
        if(!user){
            return res.status(400).json({msg : "User does not exist!"});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({msg : "Incorrect password!"})
        }
        
        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET);
        const userData = user.toObject();
        delete userData.password;
        res.json({token, ...userData});



    } catch (e) {
        res.status(500).json({msg: e.message});
    }
})

authRouter.get('/IsTokenValid', async (req, res) => {
    try {
        const token = req.header('x-auth-token');


        if(token == '') return res.json(false);
        if(!token) return res.json(false);
        let isVerified;
        try {
            isVerified = jwt.verify(token, process.env.JWT_SECRET);
        } catch (e) {
            return res.json(false);
        }

        const user = await User.findById(isVerified.id);
        if(!user) return res.json(false);

        res.json(true);

    } catch (e) {
        res.status(500).json({msg : e.message});
    }
})


authRouter.get('/', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user);
        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }
        res.json({...user._doc, token: req.token});
    } catch (e) {
        res.status(500).json({ msg: e.message });
    }
})


module.exports = authRouter;
