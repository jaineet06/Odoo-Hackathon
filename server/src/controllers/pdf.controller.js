import { asyncHandler } from "../utils/asyncHandler.js";
import * as tripService from "../services/trip.service.js";
import { generateTripPDF } from "../utils/pdfGenerator.js";

function safeFilename(name) {
  const base = String(name || "trip")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80) || "trip";
  return `traveloop-${base}.pdf`;
}

export const exportTripPdf = asyncHandler(async (req, res) => {
  const tripId = Number(req.params.id);
  const trip = await tripService.getTripForOwner(req.user.id, tripId, req.user.role);
  const buffer = await generateTripPDF(trip);
  const filename = safeFilename(trip.name);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Length", String(buffer.length));
  return res.send(buffer);
});
