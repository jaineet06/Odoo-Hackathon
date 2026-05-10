import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/shared/Layout.jsx";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute.jsx";
import { AdminRoute } from "@/components/shared/AdminRoute.jsx";
import { UserRoute } from "@/components/shared/UserRoute.jsx";
import { DefaultRedirect } from "@/components/shared/DefaultRedirect.jsx";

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
import CityDetail from "@/pages/cities/CityDetail.jsx";
import ActivitySearch from "@/pages/activities/ActivitySearch.jsx";
import BudgetBreakdown from "@/pages/budget/BudgetBreakdown.jsx";
import PackingChecklist from "@/pages/packing/PackingChecklist.jsx";
import TripNotes from "@/pages/notes/TripNotes.jsx";
import PublicItinerary from "@/pages/share/PublicItinerary.jsx";
import Profile from "@/pages/profile/Profile.jsx";
import ProfileNetwork from "@/pages/profile/ProfileNetwork.jsx";
import Settings from "@/pages/settings/Settings.jsx";
import AdminDashboard from "@/pages/admin/AdminDashboard.jsx";
import AdminUsers from "@/pages/admin/AdminUsers.jsx";
import AdminCities from "@/pages/admin/AdminCities.jsx";
import AdminActivities from "@/pages/admin/AdminActivities.jsx";
import AdminPosts from "@/pages/admin/AdminPosts.jsx";
import Community from "@/pages/community/Community.jsx";
import PostDetail from "@/pages/community/PostDetail.jsx";
import CreatePost from "@/pages/community/CreatePost.jsx";
import EditPost from "@/pages/community/EditPost.jsx";
import UserProfile from "@/pages/community/UserProfile.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/share/:tripId" element={<PublicItinerary />} />

      <Route element={<Layout />}>
        <Route path="/community/posts/:id" element={<PostDetail />} />
        <Route path="/community/users/:userId" element={<UserProfile />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<UserRoute />}>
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
            <Route path="/cities/:cityId" element={<CityDetail />} />
            <Route path="/activities" element={<ActivitySearch />} />
            <Route path="/community" element={<Community />} />
            <Route path="/community/create" element={<CreatePost />} />
            <Route path="/community/edit/:id" element={<EditPost />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/network" element={<ProfileNetwork />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route element={<Layout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/cities" element={<AdminCities />} />
            <Route path="/admin/activities" element={<AdminActivities />} />
            <Route path="/admin/posts" element={<AdminPosts />} />
            <Route path="/admin/analytics" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}
