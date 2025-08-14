import { type RouteConfig, index } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  { path: "login", file: "routes/login.tsx" },
  { path: "signup", file: "routes/signup.tsx" },
  { path: "search", file: "routes/search.tsx" },
  { path: "dashboard",
    file: "routes/dashboard.tsx",
    children: [
      { index: true, file: "routes/dashboard/main.tsx" },
      { path: "venues", file: "routes/dashboard/venues.tsx" },
        { path: "venue-details/:documentId", file: "routes/dashboard/venue-details.tsx", },
      { path: "events", file: "routes/dashboard/events.tsx" },
        { path: "event-details/:documentId", file: "routes/dashboard/event-details.tsx" }, 
      { path: "tickets", file: "routes/dashboard/tickets.tsx" },
      { path: "search", file: "routes/dashboard/d_search.tsx" },
    ]},
] satisfies RouteConfig;
