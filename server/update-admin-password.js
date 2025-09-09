import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function updateAdminPassword() {
  try {
    const newPassword = "123456"; // שנה את הסיסמה הזאת למה שאתה רוצה
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedAdmin = await prisma.user.update({
      where: { email: "admin@example.com" },
      data: { password: hashedPassword },
      select: { id: true, email: true, name: true, role: true },
    });

    console.log("✅ סיסמת האדמין עודכנה בהצלחה!");
    console.log("פרטי האדמין:", updatedAdmin);
    console.log(`📧 Email: admin@example.com`);
    console.log(`🔑 Password: ${newPassword}`);
  } catch (error) {
    console.error("❌ שגיאה בעדכון הסיסמה:", error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdminPassword();
