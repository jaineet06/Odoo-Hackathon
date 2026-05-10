/** Breadcrumb + page title from the current path (app shell). */
export function getPageMeta(pathname) {
  const path = pathname.replace(/\/$/, "") || "/";

  if (path === "/dashboard") {
    return {
      title: "Dashboard",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Dashboard", to: null },
      ],
    };
  }

  if (path === "/trips") {
    return {
      title: "My Trips",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: null },
      ],
    };
  }

  if (path === "/trips/create") {
    return {
      title: "Plan new trip",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "New trip", to: null },
      ],
    };
  }

  if (path === "/cities") {
    return {
      title: "Cities",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Cities", to: null },
      ],
    };
  }

  const cityDetail = path.match(/^\/cities\/([^/]+)$/);
  if (cityDetail && cityDetail[1] !== "create") {
    return {
      title: "City",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Cities", to: "/cities" },
        { label: "Details", to: null },
      ],
    };
  }

  if (path === "/activities") {
    return {
      title: "Activities",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Activities", to: null },
      ],
    };
  }

  if (path === "/community") {
    return {
      title: "Community",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Community", to: null },
      ],
    };
  }

  if (path === "/community/create") {
    return {
      title: "Share with the community",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Community", to: "/community" },
        { label: "New post", to: null },
      ],
    };
  }

  const communityEdit = path.match(/^\/community\/edit\/([^/]+)$/);
  if (communityEdit) {
    return {
      title: "Edit post",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Community", to: "/community" },
        { label: "Edit", to: null },
      ],
    };
  }

  const communityPost = path.match(/^\/community\/posts\/([^/]+)$/);
  if (communityPost) {
    return {
      title: "Post",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Community", to: "/community" },
        { label: "Post", to: null },
      ],
    };
  }

  const communityUser = path.match(/^\/community\/users\/([^/]+)$/);
  if (communityUser) {
    return {
      title: "Traveler profile",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Community", to: "/community" },
        { label: "Profile", to: null },
      ],
    };
  }

  if (path === "/profile") {
    return {
      title: "Profile",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Profile", to: null },
      ],
    };
  }

  if (path === "/profile/network") {
    return {
      title: "Followers & Following",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Profile", to: "/profile" },
        { label: "Network", to: null },
      ],
    };
  }

  if (path === "/settings") {
    return {
      title: "Settings",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Settings", to: null },
      ],
    };
  }

  const tripEdit = path.match(/^\/trips\/([^/]+)\/edit$/);
  if (tripEdit) {
    return {
      title: "Edit trip",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Edit", to: null },
      ],
    };
  }

  const tripItin = path.match(/^\/trips\/([^/]+)\/itinerary$/);
  if (tripItin) {
    return {
      title: "Itinerary",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Itinerary", to: null },
      ],
    };
  }

  const tripView = path.match(/^\/trips\/([^/]+)\/view$/);
  if (tripView) {
    return {
      title: "Trip view",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "View", to: null },
      ],
    };
  }

  const tripBudget = path.match(/^\/trips\/([^/]+)\/budget$/);
  if (tripBudget) {
    return {
      title: "Budget",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Budget", to: null },
      ],
    };
  }

  const tripPacking = path.match(/^\/trips\/([^/]+)\/packing$/);
  if (tripPacking) {
    return {
      title: "Packing list",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Packing", to: null },
      ],
    };
  }

  const tripNotes = path.match(/^\/trips\/([^/]+)\/notes$/);
  if (tripNotes) {
    return {
      title: "Notes",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Notes", to: null },
      ],
    };
  }

  const tripDetail = path.match(/^\/trips\/([^/]+)$/);
  if (tripDetail) {
    return {
      title: "Trip overview",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "My Trips", to: "/trips" },
        { label: "Overview", to: null },
      ],
    };
  }

  if (path === "/admin") {
    return {
      title: "Admin",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Admin", to: null },
      ],
    };
  }

  if (path === "/admin/users") {
    return {
      title: "User management",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Admin", to: "/admin" },
        { label: "Users", to: null },
      ],
    };
  }

  if (path === "/admin/cities") {
    return {
      title: "City management",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Admin", to: "/admin" },
        { label: "Cities", to: null },
      ],
    };
  }

  if (path === "/admin/activities") {
    return {
      title: "Activity management",
      breadcrumbs: [
        { label: "Home", to: "/dashboard" },
        { label: "Admin", to: "/admin" },
        { label: "Activities", to: null },
      ],
    };
  }

  return {
    title: "Traveloop",
    breadcrumbs: [{ label: "Home", to: "/dashboard" }, { label: "Page", to: null }],
  };
}
