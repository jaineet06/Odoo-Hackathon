import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth.js";

export function useTripOwnerGuard(trip) {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!trip || !user) return;
    if (user.role === "ADMIN" && trip.userId !== undefined && trip.userId !== user.id) {
      navigate("/admin", { replace: true });
    }
  }, [trip, user, navigate]);
}
