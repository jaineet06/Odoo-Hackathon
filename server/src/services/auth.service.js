import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { sendEmail } from "../config/brevo.js";
import { welcomeEmail } from "../utils/emailTemplates.js";

const SALT_ROUNDS = 12;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatar: true,
  phone: true,
  country: true,
  city: true,
  createdAt: true,
};

export async function registerUser(payload) {
  const { name, email, password, avatar, phone, country, city } = payload;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error("Email already registered");
    err.statusCode = 409;
    throw err;
  }
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed,
      role: "USER",
      avatar: avatar ?? null,
      phone: phone ?? null,
      country: country ?? null,
      city: city ?? null,
    },
    select: userSelect,
  });
  const token = signToken(user.id);
  const mail = welcomeEmail(user.name);
  void sendEmail(user.email, mail.subject, mail.html);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }
  if (user.suspended) {
    const err = new Error("Account suspended");
    err.statusCode = 403;
    throw err;
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    country: user.country,
    city: user.city,
    createdAt: user.createdAt,
  };
  const token = signToken(user.id);
  return { user: safeUser, token };
}

export function signToken(userId) {
  if (!process.env.JWT_SECRET) {
    const err = new Error("JWT_SECRET is missing");
    err.statusCode = 503;
    throw err;
  }
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
