import "dotenv/config";
import { prisma } from "../src/db.js";
import { seedExercises } from "../src/services/exercises.js";

// Writes to the one shared database, which the deployed site also uses.
seedExercises()
  .then((added) => console.log(`${added} exercises added`))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
