import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/school_mis',
  jwtSecret: process.env.JWT_SECRET || 'change-me',
  schoolName: process.env.SCHOOL_NAME || 'Harmons Primary and Infant School'
};
