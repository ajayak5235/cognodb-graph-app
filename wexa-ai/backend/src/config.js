import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const requiredVars = ['COGNODB_URI', 'COGNODB_USER', 'COGNODB_PASSWORD'];
for (const name of requiredVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

export const PORT = process.env.PORT || 4000;
export const COGNODB_URI = process.env.COGNODB_URI;
export const COGNODB_USER = process.env.COGNODB_USER;
export const COGNODB_PASSWORD = process.env.COGNODB_PASSWORD;
