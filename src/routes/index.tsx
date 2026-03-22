import { createBrowserRouter, Navigate } from "react-router-dom"
import { Login } from "@/pages/Login"
import { ForgotPassword } from "@/pages/ForgotPassword"
import { ResetPassword } from "@/pages/ResetPassword"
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
import { Users } from "@/pages/Users"
import { Profile } from "@/pages/Profile"
import { Reports } from "@/pages/Reports"
import { WhatsApp } from "@/pages/WhatsApp"
import { Inventory } from "@/pages/Inventory"
import { Quotes } from "@/pages/Quotes"
import { QuoteDetail } from "@/pages/QuoteDetail"
import { Vehicles } from "@/pages/Vehicles"
import { VehicleDetail } from "@/pages/VehicleDetail"
import { MercadoLibre } from "@/pages/MercadoLibre"
import { Integrations } from "@/pages/Integrations"
import { Financing } from "@/pages/Financing"
import { NotFound } from "@/pages/NotFound"
import { AppLayout } from "@/components/layout/AppLayout"
import ProtectedRoute from "@/features/auth/components/ProtectedRoute"

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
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
      {
        path: "users",
        element: <Users />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
      {
        path: "comunicaciones",
        element: <WhatsApp />,
      },
      {
        path: "whatsapp",
        element: <Navigate to="/comunicaciones" replace />,
      },
      {
        path: "inventory",
        element: <Inventory />,
      },
      {
        path: "quotes",
        element: <Quotes />,
      },
      {
        path: "quotes/:id",
        element: <QuoteDetail />,
      },
      {
        path: "vehicles",
        element: <Vehicles />,
      },
      {
        path: "vehicles/:id",
        element: <VehicleDetail />,
      },
      {
        path: "mercadolibre",
        element: <MercadoLibre />,
      },
      {
        path: "integrations",
        element: <Integrations />,
      },
      {
        path: "financing",
        element: <Financing />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
])
