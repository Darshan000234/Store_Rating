import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { userFields } from "../utils/validation.js";

export async function authenticate(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Please log in" });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ message: "Please log in again" });
  }

  if (!Number.isInteger(payload.id) || payload.id < 1) {
    return res.status(401).json({ message: "Invalid login" });
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: userFields,
  });

  if (!user) {
    return res.status(401).json({ message: "Please log in again" });
  }

  req.user = user;
  next();
}

export function authorize(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Access denied" });
    }

    next();
  };
}