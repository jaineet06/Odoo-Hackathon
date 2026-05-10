import { useState } from "react";
import toast from "react-hot-toast";
import api from "@/lib/api.js";

export function usePDFExport() {
  const [exporting, setExporting] = useState(false);

  const exportPDF = async (tripId, tripName) => {
    setExporting(true);
    try {
      const response = await api.get(`/trips/${tripId}/export/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `traveloop-${String(tripName || "trip").replace(/\s+/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded successfully ✈️");
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setExporting(false);
    }
  };

  return { exportPDF, exporting };
}
