import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/shared/Layout.jsx";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute.jsx";
import { AdminRoute } from "@/components/shared/AdminRoute.jsx";

import Landing from "@/pages/Landing.jsx";
import Login from "@/pages/auth/Login.jsx";
import Register from "@/pages/auth/Register.jsx";
import Dashboard from "@/pages/dashboard/Dashboard.jsx";
import TripList from "@/pages/trips/TripList.jsx";
import TripCreate from "@/pages/trips/TripCreate.jsx";
import TripDetail from "@/pages/trips/TripDetail.jsx";
import TripEdit from "@/pages/trips/TripEdit.jsx";
import ItineraryBuilder from "@/pages/itinerary/ItineraryBuilder.jsx";
import ItineraryView from "@/pages/itinerary/ItineraryView.jsx";
import CitySearch from "@/pages/cities/CitySearch.jsx";
import ActivitySearch from "@/pages/activities/ActivitySearch.jsx";
import BudgetBreakdown from "@/pages/budget/BudgetBreakdown.jsx";
import PackingChecklist from "@/pages/packing/PackingChecklist.jsx";
import TripNotes from "@/pages/notes/TripNotes.jsx";
import PublicItinerary from "@/pages/share/PublicItinerary.jsx";
import Profile from "@/pages/profile/Profile.jsx";
import AdminDashboard from "@/pages/admin/AdminDashboard.jsx";
import AdminUsers from "@/pages/admin/AdminUsers.jsx";
import AdminCities from "@/pages/admin/AdminCities.jsx";
import AdminActivities from "@/pages/admin/AdminActivities.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/share/:tripId" element={<PublicItinerary />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trips" element={<TripList />} />
          <Route path="/trips/create" element={<TripCreate />} />
          <Route path="/trips/:tripId" element={<TripDetail />} />
          <Route path="/trips/:tripId/edit" element={<TripEdit />} />
          <Route path="/trips/:tripId/itinerary" element={<ItineraryBuilder />} />
          <Route path="/trips/:tripId/view" element={<ItineraryView />} />
          <Route path="/trips/:tripId/budget" element={<BudgetBreakdown />} />
          <Route path="/trips/:tripId/packing" element={<PackingChecklist />} />
          <Route path="/trips/:tripId/notes" element={<TripNotes />} />
          <Route path="/cities" element={<CitySearch />} />
          <Route path="/activities" element={<ActivitySearch />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/cities" element={<AdminCities />} />
            <Route path="/admin/activities" element={<AdminActivities />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
