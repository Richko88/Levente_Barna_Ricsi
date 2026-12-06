const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const bcrypt = require("bcryptjs");
const { eq } = require("drizzle-orm");
const { db, pool } = require("./db/db");
const { users } = require("./db/schema");

async function createAdmin() {
  const name = process.env.ADMIN_NAME || "Iskolai Admin";
  const email = (process.env.ADMIN_EMAIL || "admin@iskola.hu").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin123!";

  const [existing] = await db.select().from(users).where(eq(users.email, email));
  const hashedPassword = await bcrypt.hash(password, 10);

  if (existing) {
    await db.update(users).set({ name, password: hashedPassword, role: "admin" }).where(eq(users.id, existing.id));
    console.log("A meglévő felhasználó admin jogosultságot kapott:", email);
  } else {
    await db.insert(users).values({ name, email, password: hashedPassword, role: "admin" });
    console.log("Admin felhasználó létrehozva:", email);
  }
}

createAdmin()
  .catch((error) => {
    console.error("Admin létrehozási hiba:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });