import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { DashboardLayout } from '@/shared/layouts/DashboardLayout'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'

// Lazy-load every page so each route ships as its own chunk, keeping the
// initial (login) bundle small.
const lazyPage = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T
) => lazy(() => loader().then((m) => ({ default: m[name] })))

const LoginPage = lazyPage(() => import('@/features/auth/pages/LoginPage'), 'LoginPage')
const DashboardPage = lazyPage(() => import('@/features/dashboard/pages/DashboardPage'), 'DashboardPage')
const CorrespondencePage = lazyPage(() => import('@/features/correspondence/pages/CorrespondencePage'), 'CorrespondencePage')
const NewCorrespondencePage = lazyPage(() => import('@/features/correspondence/pages/NewCorrespondencePage'), 'NewCorrespondencePage')
const CorrespondenceDetailPage = lazyPage(() => import('@/features/correspondence/pages/CorrespondenceDetailPage'), 'CorrespondenceDetailPage')
const EditCorrespondencePage = lazyPage(() => import('@/features/correspondence/pages/EditCorrespondencePage'), 'EditCorrespondencePage')
const VisitorsPage = lazyPage(() => import('@/features/visitors/pages/VisitorsPage'), 'VisitorsPage')
const NewVisitorPage = lazyPage(() => import('@/features/visitors/pages/NewVisitorPage'), 'NewVisitorPage')
const RequestsPage = lazyPage(() => import('@/features/requests/pages/RequestsPage'), 'RequestsPage')
const NewRequestPage = lazyPage(() => import('@/features/requests/pages/NewRequestPage'), 'NewRequestPage')
const RequestDetailPage = lazyPage(() => import('@/features/requests/pages/RequestDetailPage'), 'RequestDetailPage')
const MeetingsPage = lazyPage(() => import('@/features/meetings/pages/MeetingsPage'), 'MeetingsPage')
const NewMeetingPage = lazyPage(() => import('@/features/meetings/pages/NewMeetingPage'), 'NewMeetingPage')
const MeetingDetailPage = lazyPage(() => import('@/features/meetings/pages/MeetingDetailPage'), 'MeetingDetailPage')
const EditMeetingPage = lazyPage(() => import('@/features/meetings/pages/EditMeetingPage'), 'EditMeetingPage')
const AssetsPage = lazyPage(() => import('@/features/assets/pages/AssetsPage'), 'AssetsPage')
const NewAssetPage = lazyPage(() => import('@/features/assets/pages/NewAssetPage'), 'NewAssetPage')
const AssetDetailPage = lazyPage(() => import('@/features/assets/pages/AssetDetailPage'), 'AssetDetailPage')
const EditAssetPage = lazyPage(() => import('@/features/assets/pages/EditAssetPage'), 'EditAssetPage')
const StationeryPage = lazyPage(() => import('@/features/stationery/pages/StationeryPage'), 'StationeryPage')
const NewStockPage = lazyPage(() => import('@/features/stationery/pages/NewStockPage'), 'NewStockPage')
const StockMovementPage = lazyPage(() => import('@/features/stationery/pages/StockMovementPage'), 'StockMovementPage')
const EditStockPage = lazyPage(() => import('@/features/stationery/pages/EditStockPage'), 'EditStockPage')
const DocumentsPage = lazyPage(() => import('@/features/documents/pages/DocumentsPage'), 'DocumentsPage')
const NewDocumentPage = lazyPage(() => import('@/features/documents/pages/NewDocumentPage'), 'NewDocumentPage')
const AIAssistantPage = lazyPage(() => import('@/features/ai-assistant/pages/AIAssistantPage'), 'AIAssistantPage')
const ReportsPage = lazyPage(() => import('@/features/reports/pages/ReportsPage'), 'ReportsPage')
const SettingsPage = lazyPage(() => import('@/features/settings/pages/SettingsPage'), 'SettingsPage')
const AccountPage = lazyPage(() => import('@/features/settings/pages/AccountPage'), 'AccountPage')

const AuthFallback = <LoadingSpinner fullPage label="..." />

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', element: <Suspense fallback={AuthFallback}><LoginPage /></Suspense> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/correspondence', element: <CorrespondencePage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [{ path: '/correspondence/new', element: <NewCorrespondencePage /> }],
          },
          { path: '/correspondence/:id', element: <CorrespondenceDetailPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [{ path: '/correspondence/:id/edit', element: <EditCorrespondencePage /> }],
          },
          { path: '/visitors', element: <VisitorsPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [{ path: '/visitors/new', element: <NewVisitorPage /> }],
          },
          { path: '/requests', element: <RequestsPage /> },
          { path: '/requests/new', element: <NewRequestPage /> },
          { path: '/requests/:id', element: <RequestDetailPage /> },
          { path: '/meetings', element: <MeetingsPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [
              { path: '/meetings/new', element: <NewMeetingPage /> },
              { path: '/meetings/:id/edit', element: <EditMeetingPage /> },
            ],
          },
          { path: '/meetings/:id', element: <MeetingDetailPage /> },
          { path: '/assets', element: <AssetsPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [
              { path: '/assets/new', element: <NewAssetPage /> },
              { path: '/assets/:id/edit', element: <EditAssetPage /> },
            ],
          },
          { path: '/assets/:id', element: <AssetDetailPage /> },
          { path: '/stationery', element: <StationeryPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [
              { path: '/stationery/new', element: <NewStockPage /> },
              { path: '/stationery/:id/edit', element: <EditStockPage /> },
            ],
          },
          { path: '/stationery/:id', element: <StockMovementPage /> },
          { path: '/documents', element: <DocumentsPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin', 'officer']} />,
            children: [{ path: '/documents/new', element: <NewDocumentPage /> }],
          },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/ai-assistant', element: <AIAssistantPage /> },
          { path: '/account', element: <AccountPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin']} />,
            children: [{ path: '/settings', element: <SettingsPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
