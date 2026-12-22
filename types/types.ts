export type Task = {
  id: number;
  title: string;
  description: string;
  status: "PENDING" | "COMPLETED";
  createdAt: string; // dates arrve in JSON format
};

export type Role = "ADMIN" | "MEMBER";
export type TokenPayload = {
  userId: number;
  role: Role;
};

export type Currentuser = {
  id: number;
  email: string;
  role: Role;
};

export type Member = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
};
