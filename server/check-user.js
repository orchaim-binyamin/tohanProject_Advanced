const { PrismaClient } = require("./src/generated/prisma/client");

const prisma = new PrismaClient();

async function checkUser() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: "turjhho1@gmail.com" },
      select: { id: true, email: true, name: true, role: true, status: true },
    });

    if (user) {
      console.log("✅ משתמש נמצא:");
      console.log(user);
    } else {
      console.log("❌ משתמש לא נמצא");
    }
  } catch (error) {
    console.error("❌ שגיאה:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
