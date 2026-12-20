import { hashPassword, verifyPassword } from "../lib/password";

async function main() {
  // const hash1 = await hashPassword(`Admin@123`);
  // const hash2 = await hashPassword(`Admin@123`);

  // // diff hash values on different runs, both 60 char long
  // console.log(`hash 1 : ${hash1}`);
  // console.log(`hash 2 : ${hash2}`);
  // console.log(`hash 1 length : ${hash1.length}`);
  // console.log(`hash 2 length : ${hash2.length}`);

  const stored = await hashPassword("Admin@123");
  console.log("correct: ", await verifyPassword("Admin@123", stored));
  console.log("lowercase: ", await verifyPassword("admin@123", stored));
  console.log("one digit: ", await verifyPassword("Admin@124", stored));
}

main();
