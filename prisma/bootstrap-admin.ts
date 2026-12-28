import fs from "fs";
import path from "path";
import readline from "readline";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log("\n=== New Subhash General Stores — Super Admin Bootstrap ===\n");

  const name =
    process.env.SUPER_ADMIN_NAME || (await prompt("Admin Full Name: "));
  const email = (
    process.env.SUPER_ADMIN_EMAIL || (await prompt("Admin Email: "))
  ).toLowerCase();
  const phone =
    process.env.SUPER_ADMIN_PHONE || (await prompt("Admin 10-digit Mobile: "));
  const password =
    process.env.SUPER_ADMIN_PASSWORD ||
    (await prompt("Admin Password (min 8 chars, upper+lower+number): "));

  if (!name || name.length < 2) {
    throw new Error("Admin name must be at least 2 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Invalid email address.");
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error("Phone must be a valid 10-digit Indian mobile number.");
  }
  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    throw new Error(
      "Password must be at least 8 characters and include uppercase, lowercase, and a number."
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone }] },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log("\nUpdated existing user to SUPER_ADMIN.");
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log("\nCreated SUPER_ADMIN account.");
  }

  console.log("You can now sign in at: http://localhost:3000/admin/login\n");
}

main()
  .catch((err) => {
    console.error("Bootstrap error:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
