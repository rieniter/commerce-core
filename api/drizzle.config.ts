import { defineConfig } from "drizzle-kit";
import * as path from "path"
import * as dotenv from "dotenv";
import { expand } from 'dotenv-expand';

//expand(dotenv.config());
dotenv.config({path:'.env'});
const dbURL = process.env.DATABASE_URL_TEST ?? process.env.DATABASE_URL

if(!dbURL){
  throw new Error('DATABASE_URL environment variable is missing in api/.env');
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema/schema.ts",
  out: "./src/database/migrations",
  dbCredentials:{
    url: dbURL,
  },
  verbose: true,
  strict: true,
  casing: 'snake_case'
});
