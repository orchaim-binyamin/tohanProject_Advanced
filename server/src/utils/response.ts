// **תפקיד הקובץ:** פורמט תשובות API לפי המפרט
// מבטיח שכל התשובות עומדות בתקן: { success, data, error }

import type { Response } from "express";

// פורמט הצלחה
export function successResponse(
  res: Response,
  data: any,
  statusCode: number = 200
) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
  });
}

// פורמט שגיאה
export function errorResponse(
  res: Response,
  code: string,
  message: string,
  statusCode: number = 400
) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code,
      message,
    },
  });
}
