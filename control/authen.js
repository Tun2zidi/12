const bcrypt = require("bcryptjs");
const UserDB = require("../model/userModel");

const userLogin = async function (req, res, username, password) {
    const user = await UserDB.findByKey('username', username);

    if (user) {
        if (typeof user.password !== 'string') {
            throw new Error("Stored password is invalid");
        }
        const isPasswordCorrect = bcrypt.compareSync(password, user.password);
        if (isPasswordCorrect) {
            req.session.authenticated = true;
            req.session.userId = user.id;
            req.session.username = username;
            console.log("User logged in. Session ID: ", req.sessionID);
        } else {
            throw new Error("Wrong authentication");
        }
    } else {
        const hashedPassword = bcrypt.hashSync(password, 10);
        const newUser = await UserDB.create({ username: username, password: hashedPassword });
        
        req.session.authenticated = true;
        req.session.userId = newUser.insertId;
        req.session.username = username;
        console.log("New user created");
    }
};

const authentication = async (req, res, next) => {
    if (!req.session || !req.session.authenticated) {
        return res.redirect("/?q=session-expired");
    }
    
    try {
        let user = await UserDB.findById(req.session.userId);
        if (!user) {
            req.session.destroy();
            return res.redirect("/?q=session-expired");
        }
        next();
    } catch (err) {
        res.status(500).json({ msg: "Server error." });
    }
};

module.exports = { userLogin, authentication };