import { prisma } from "../config/db.js";
import { assertTripOwner } from "./trip.service.js";

export async function listNotes(userId, tripId, stopId) {
  await assertTripOwner(tripId, userId);
  const where = { tripId };
  if (stopId !== undefined && stopId !== null && stopId !== "") {
    where.stopId = Number(stopId);
  }
  return prisma.note.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function createNote(userId, tripId, payload) {
  await assertTripOwner(tripId, userId);
  return prisma.note.create({
    data: {
      tripId,
      stopId: payload.stopId != null ? Number(payload.stopId) : null,
      content: payload.content,
    },
  });
}

export async function updateNote(userId, tripId, noteId, payload) {
  await assertTripOwner(tripId, userId);
  const note = await prisma.note.findFirst({
    where: { id: noteId, tripId },
  });
  if (!note) {
    const err = new Error("Note not found");
    err.statusCode = 404;
    throw err;
  }
  return prisma.note.update({
    where: { id: noteId },
    data: {
      content: payload.content !== undefined ? payload.content : note.content,
      stopId:
        payload.stopId !== undefined
          ? payload.stopId != null
            ? Number(payload.stopId)
            : null
          : note.stopId,
    },
  });
}

export async function deleteNote(userId, tripId, noteId) {
  await assertTripOwner(tripId, userId);
  const note = await prisma.note.findFirst({
    where: { id: noteId, tripId },
  });
  if (!note) {
    const err = new Error("Note not found");
    err.statusCode = 404;
    throw err;
  }
  await prisma.note.delete({ where: { id: noteId } });
  return { ok: true };
}
