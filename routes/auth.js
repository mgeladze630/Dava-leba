const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/auth");

router.get("/register", (req, res) => {
    res.render("register");
});

router.post("/register", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.render("register", {
                error: "ყველა ველი აუცილებელია",
            });

        }

        if (password.length < 6) {

            return res.render("register", {
                error: "პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს",
            });

        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {

            return res.render("register", {
                error: "ეს email უკვე არსებობს",
            });

        }

        const user = new User({
            email,
            password,
        });

        await user.save();

        res.redirect("/login");

    } catch (error) {

        res.render("register", {
            error: "დაფიქსირდა შეცდომა",
        });

    }

});

router.get("/login", (req, res) => {
    res.render("login");
});

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.render("login", {
                error: "არასწორი მონაცემები",
            });

        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {

            return res.render("login", {
                error: "არასწორი მონაცემები",
            });

        }

        req.session.userId = user._id;

        res.redirect("/dashboard");

    } catch (error) {

        res.render("login", {
            error: "დაფიქსირდა შეცდომა",
        });

    }

});

router.get("/dashboard", authMiddleware, (req, res) => {

    res.render("dashboard");

});

router.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.redirect("/login");

    });

});

module.exports = router;