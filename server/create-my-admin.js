const { PrismaClient } = require("./src/gener ated/prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function createNewAdmin() {
  try {
    // **הפרטים שלך:**
    const adminEmail = "turjhho1@gmail.com"; // שם הדואר שלך
    const adminPassword = "admin123@"; // הסיסמה שלך
    const adminName = "אורחיים בנימין"; // השם שלך
    
    // בדיקה אם המייל כבר קיים
    const existingUser = await prisma.user.findUnique({ 
      where: { email: adminEmail } 
    });
    
    if (existingUser) {
      // אם המשתמש קיים - נעדכן אותו לאדמין
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const updatedUser = await prisma.user.update({
        where: { email: adminEmail },
        data: { 
          password: hashedPassword,
          role: "ADMIN",
          status: "ACTIVE"
        },
        select: { id: true, email: true, name: true, role: true }
      });
      
      console.log("✅ המשתמש הקיים עודכן לאדמין!");
      console.log("פרטי האדמין:", updatedUser);
    } else {
      // אם המשתמש לא קיים - ניצור חדש
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const newAdmin = await prisma.user.create({
        data: {
          email: adminEmail,
          password: hashedPassword,
          name: adminName,
          role: "ADMIN",
          status: "ACTIVE"
        },
        select: { id: true, email: true, name: true, role: true }
      });
      
      console.log("✅ אדמין חדש נוצר בהצלחה!");
      console.log("פרטי האדמין:", newAdmin);
    }
    
    console.log(`\n🎯 כעת תוכל להתחבר עם:`);
    console.log(`📧 Email: ${adminEmail}`);
    console.log(`🔑 Password: ${adminPassword}`);
    
  } catch (error) {
    console.error("❌ שגיאה:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createNewAdmin();
