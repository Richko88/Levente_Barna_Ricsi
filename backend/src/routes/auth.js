
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { eq } = require("drizzle-orm");
const { db } = require("../db/db");
const { users } = require("../db/schema");
const { auth, getSecret } = require("../middleware/auth");

const router = express.Router();

const createToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  getSecret(),
  { expiresIn: "8h" }
);

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
});

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Minden mező kitöltése kötelező." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: "A jelszónak legalább 6 karakteresnek kell lennie." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existingUser] = await db.select().from(users).where(eq(users.email, normalizedEmail));

    if (existingUser) {
      return res.status(409).json({ success: false, message: "Ezzel az e-mail címmel már regisztráltak." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.insert(users).values({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "visitor"
    });

    const [newUser] = await db.select().from(users).where(eq(users.email, normalizedEmail));

    return res.status(201).json({
      success: true,
      message: "Sikeres regisztráció!",
      token: createToken(newUser),
      user: publicUser(newUser)
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Ezzel az e-mail címmel már regisztráltak." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Add meg az e-mail címedet és a jelszavadat." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail));

    if (!user) {
      return res.status(401).json({ success: false, message: "Hibás e-mail cím vagy jelszó." });
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);

    if (!passwordIsCorrect) {
      return res.status(401).json({ success: false, message: "Hibás e-mail cím vagy jelszó." });
    }

    return res.status(200).json({
      success: true,
      message: "Sikeres bejelentkezés!",
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", auth, async (req, res, next) => {
  try {
    const [user] = await db.select().from(users).where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json({ success: false, message: "A felhasználó nem található." });
    }

    res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
