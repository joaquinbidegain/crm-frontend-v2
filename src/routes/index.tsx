import { createBrowserRouter, Navigate } from "react-router-dom"
import { Login } from "@/pages/Login"
import { Dashboard } from "@/pages/Dashboard"
import { Companies } from "@/pages/Companies"
import { CompanyDetail } from "@/pages/CompanyDetail"
import { Contacts } from "@/pages/Contacts"
import { ContactDetail } from "@/pages/ContactDetail"
import { Opportunities } from "@/pages/Opportunities"
import { OpportunityDetail } from "@/pages/OpportunityDetail"
import { Pipeline } from "@/pages/Pipeline"
import { Activities } from "@/pages/Activities"
import { Tasks } from "@/pages/Tasks"
import { NotFound } from "@/pages/NotFound"
import { AppLayout } from "@/components/layout/AppLayout"
import ProtectedRoute from "@/features/auth/components/ProtectedRoute"

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "companies",
        element: <Companies />,
      },
      {
        path: "companies/:id",
        element: <CompanyDetail />,
      },
      {
        path: "contacts",
        element: <Contacts />,
      },
      {
        path: "contacts/:id",
        element: <ContactDetail />,
      },
      {
        path: "opportunities",
        element: <Opportunities />,
      },
      {
        path: "opportunities/:id",
        element: <OpportunityDetail />,
      },
      {
        path: "pipeline",
        element: <Pipeline />,
      },
      {
        path: "activities",
        element: <Activities />,
      },
      {
        path: "tasks",
        element: <Tasks />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
])
