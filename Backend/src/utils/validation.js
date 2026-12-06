import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

export const userFields = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
};

export const roles = ["ADMIN", "USER", "OWNER"];

export function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

export function positiveId(value) {
  if (!["string", "number"].includes(typeof value)) {
    fail("Invalid ID");
  }

  const id = Number(value);

  if (
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > 2147483647
  ) {
    fail("Invalid ID");
  }

  return id;
}

export function contactFields(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (name.length < 20 || name.length > 60) {
    fail("Name must be 20 to 60 characters");
  }

  if (!address || address.length > 400) {
    fail("Enter an address of up to 400 characters");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("Enter a valid email");
  }

  return { name, email, address };
}

export function checkPassword(password) {
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 16 ||
    !/[A-Z]/.test(password) ||
    !/[\p{P}\p{S}]/u.test(password)
  ) {
    fail("Use 8 to 16 characters, one uppercase letter and one special character");
  }
}

export async function createAccount(body, role) {
  const data = contactFields(body);
  checkPassword(body.password);

  if (!roles.includes(role)) {
    fail("Invalid role");
  }

  const password = await bcrypt.hash(body.password, 10);

  try {
    return await prisma.user.create({
      data: { ...data, password, role },
      select: userFields,
    });
  } catch (error) {
    if (error.code === "P2002") {
      fail("Email already in use", 409);
    }
    throw error;
  }
}