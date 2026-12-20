import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10; // 2 power 10

// hashPassword with bcryptjs and see that the same password gives a different hash every time.
export async function hashPassword(plain: string): Promise<string> {
  // bcrypt.hash generates a salt, runs 2¹⁰ rounds, and returns one string containing version, cost, salt and hash.
  return bcrypt.hash(plain, SALT_ROUNDS);
}

//  verifyPassword and prove it accepts the right password and rejects a wrong one, even though hashes differ every time.
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
