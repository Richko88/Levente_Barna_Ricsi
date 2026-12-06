const {
  mysqlTable,
  int,
  varchar,
  mysqlEnum,
  datetime,
  timestamp,
  uniqueIndex,
  index
} = require("drizzle-orm/mysql-core");

const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["visitor", "admin"]).notNull().default("visitor"),
  createdAt: timestamp("created_at").defaultNow().notNull()
}, (table) => ({
  emailUnique: uniqueIndex("users_email_unique").on(table.email)
}));

const lessons = mysqlTable("lessons", {
  id: int("id").autoincrement().primaryKey(),
  subject: varchar("subject", { length: 120 }).notNull(),
  teacher: varchar("teacher", { length: 120 }).notNull(),
  room: varchar("room", { length: 80 }).notNull(),
  startTime: datetime("start_time").notNull(),
  endTime: datetime("end_time").notNull(),
  capacity: int("capacity").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
}, (table) => ({
  roomIndex: index("lessons_room_idx").on(table.room),
  startIndex: index("lessons_start_idx").on(table.startTime)
}));

const registrations = mysqlTable("registrations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: int("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull()
}, (table) => ({
  userLessonUnique: uniqueIndex("registrations_user_lesson_unique").on(table.userId, table.lessonId),
  lessonIndex: index("registrations_lesson_idx").on(table.lessonId)
}));

module.exports = { users, lessons, registrations };
schema.js