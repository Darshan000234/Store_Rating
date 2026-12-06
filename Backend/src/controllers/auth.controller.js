import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import {
  checkPassword,
  createAccount,
  userFields,
} from "../utils/validation.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function signup(req, res) {
  const user = await createAccount(req.body || {}, "USER");

  res.status(201).json({ user });
}

export async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter email and password" });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { ...userFields, password: true },
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  res.cookie("token", token, {
    ...cookieOptions,
    maxAge: 60 * 60 * 1000,
  });

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    },
  });
}

export function logout(req, res) {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
}

export function getMe(req, res) {
  res.json({ user: req.user });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== "string" || !currentPassword) {
    return res.status(400).json({ message: "Enter your current password" });
  }

  checkPassword(newPassword);

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
  });

  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: "Current password is wrong" });
  }

  const password = await bcrypt.hash(newPassword, 10);

  const result = await prisma.user.updateMany({
    where: { id: user.id, password: user.password },
    data: { password },
  });

  if (result.count === 0) {
    return res.status(409).json({ message: "Password changed. Try again" });
  }

  res.json({ message: "Password updated" });
}