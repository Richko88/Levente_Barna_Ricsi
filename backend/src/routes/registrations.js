const express = require("express");
const { eq, and, sql } = require("drizzle-orm");
const { db } = require("../db/db");
const { lessons, registrations } = require("../db/schema");
const { auth } = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/my", async (req, res, next) => {
  try {
    const myLessons = await db.select({
      registrationId: registrations.id,
      lessonId: lessons.id,
      subject: lessons.subject,
      teacher: lessons.teacher,
      room: lessons.room,
      startTime: lessons.startTime,
      endTime: lessons.endTime
    }).from(registrations)
      .innerJoin(lessons, eq(registrations.lessonId, lessons.id))
      .where(eq(registrations.userId, req.user.id))
      .orderBy(lessons.startTime);

    res.json({ success: true, registrations: myLessons });
  } catch (error) {
    next(error);
  }
});

router.post("/:lessonId", async (req, res, next) => {
  try {
    const lessonId = Number(req.params.lessonId);

    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ success: false, message: "Érvénytelen óraazonosító." });
    }

    await db.transaction(async (tx) => {
      const [lesson] = await tx.select().from(lessons)
        .where(eq(lessons.id, lessonId))
        .for("update");

      if (!lesson) {
        const error = new Error("A keresett óra nem található.");
        error.status = 404;
        throw error;
      }

      const [existingRegistration] = await tx.select().from(registrations).where(and(
        eq(registrations.userId, req.user.id),
        eq(registrations.lessonId, lessonId)
      ));

      if (existingRegistration) {
        const error = new Error("Erre az órára már jelentkeztél.");
        error.status = 409;
        throw error;
      }

      const [countResult] = await tx.select({
        count: sql`count(*)`
      }).from(registrations).where(eq(registrations.lessonId, lessonId));

      if (Number(countResult.count) >= lesson.capacity) {
        const error = new Error("Sajnáljuk, ez az óra már betelt.");
        error.status = 409;
        throw error;
      }

      await tx.insert(registrations).values({
        userId: req.user.id,
        lessonId
      });
    });

    res.status(201).json({ success: true, message: "Sikeresen jelentkeztél az órára!" });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Erre az órára már jelentkeztél." });
    }
    next(error);
  }
});

router.delete("/:registrationId", async (req, res, next) => {
  try {
    const registrationId = Number(req.params.registrationId);

    const [registration] = await db.select().from(registrations).where(and(
      eq(registrations.id, registrationId),
      eq(registrations.userId, req.user.id)
    ));

    if (!registration) {
      return res.status(404).json({ success: false, message: "A jelentkezés nem található." });
    }

    await db.delete(registrations).where(eq(registrations.id, registrationId));

    res.json({ success: true, message: "A jelentkezésedet sikeresen visszamondtad." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
