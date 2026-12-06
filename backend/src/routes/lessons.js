const express = require("express");
const { eq, and, lt, gt, sql } = require("drizzle-orm");
const { db } = require("../db/db");
const { lessons, registrations } = require("../db/schema");
const { auth, adminOnly } = require("../middleware/auth");
const { isValidDateRange } = require("../utilities/utilities");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    const allLessons = await db.select({
      id: lessons.id,
      subject: lessons.subject,
      teacher: lessons.teacher,
      room: lessons.room,
      startTime: lessons.startTime,
      endTime: lessons.endTime,
      capacity: lessons.capacity,
      booked: sql`(select count(*) from registrations where registrations.lesson_id = ${lessons.id})`
    }).from(lessons).orderBy(lessons.startTime);

    const result = allLessons.map((lesson) => ({
      ...lesson,
      booked: Number(lesson.booked),
      freePlaces: Math.max(0, lesson.capacity - Number(lesson.booked))
    }));

    res.json({ success: true, lessons: result });
  } catch (error) {
    next(error);
  }
});

router.post("/", adminOnly, async (req, res, next) => {
  try {
    const { subject, teacher, room, startTime, endTime, capacity } = req.body;

    if (!subject || !teacher || !room || !startTime || !endTime || capacity === undefined) {
      return res.status(400).json({ success: false, message: "Minden mező kitöltése kötelező." });
    }

    if (!isValidDateRange(startTime, endTime)) {
      return res.status(400).json({ success: false, message: "A befejezés időpontjának későbbinek kell lennie a kezdésnél." });
    }

    const numericCapacity = Number(capacity);
    if (!Number.isInteger(numericCapacity) || numericCapacity < 1) {
      return res.status(400).json({ success: false, message: "A kapacitás legalább 1 egész szám legyen." });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    const conflicts = await db.select({ id: lessons.id }).from(lessons).where(and(
      eq(lessons.room, String(room).trim()),
      lt(lessons.startTime, end),
      gt(lessons.endTime, start)
    ));

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Teremütközés! Ebben a teremben erre az időpontra már van meghirdetett óra."
      });
    }

    await db.insert(lessons).values({
      subject: String(subject).trim(),
      teacher: String(teacher).trim(),
      room: String(room).trim(),
      startTime: start,
      endTime: end,
      capacity: numericCapacity
    });

    res.status(201).json({ success: true, message: "Az óra sikeresen létrejött." });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", adminOnly, async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);

    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ success: false, message: "Érvénytelen óraazonosító." });
    }

    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));

    if (!lesson) {
      return res.status(404).json({ success: false, message: "A keresett óra nem található." });
    }

    await db.delete(lessons).where(eq(lessons.id, lessonId));

    res.json({ success: true, message: "Az óra és a hozzá tartozó jelentkezések törölve lettek." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;