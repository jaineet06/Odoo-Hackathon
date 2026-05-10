import { prisma } from "../config/db.js";
import { hashPassword } from "./auth.service.js";
import bcrypt from "bcryptjs";
import { sendEmail } from "../config/brevo.js";
import { passwordChangedEmail } from "../utils/emailTemplates.js";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatar: true,
  phone: true,
  country: true,
  city: true,
  bio: true,
  location: true,
  createdAt: true,
};

export async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: profileSelect,
  });
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const trips = await prisma.trip.findMany({
    where: { userId },
    select: {
      stops: {
        select: {
          city: {
            select: {
              id: true,
              name: true,
              country: true,
              region: true,
              imageUrl: true,
              costIndex: true,
              popularity: true,
            },
          },
        },
      },
    },
  });

  const cityMap = new Map();
  for (const trip of trips) {
    for (const stop of trip.stops) {
      const c = stop.city;
      if (!cityMap.has(c.id)) cityMap.set(c.id, c);
    }
  }
  const savedDestinations = Array.from(cityMap.values());

  return { ...user, savedDestinations };
}

export async function updateProfile(userId, payload) {
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.avatar !== undefined) data.avatar = payload.avatar;
  if (payload.phone !== undefined) data.phone = payload.phone;
  if (payload.country !== undefined) data.country = payload.country;
  if (payload.city !== undefined) data.city = payload.city;
  if (payload.bio !== undefined) data.bio = payload.bio;
  if (payload.location !== undefined) data.location = payload.location;

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: profileSelect,
  });
  return user;
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) {
    const err = new Error("Current password is incorrect");
    err.statusCode = 400;
    throw err;
  }
  const hashed = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed },
  });
  const mail = passwordChangedEmail(user.name);
  void sendEmail(user.email, mail.subject, mail.html);
  return { ok: true };
}

export async function deleteAccount(userId) {
  await prisma.user.delete({ where: { id: userId } });
  return { ok: true };
}
