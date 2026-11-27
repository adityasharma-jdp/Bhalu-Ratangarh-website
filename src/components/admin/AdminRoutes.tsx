import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from '../../context/AdminAuthContext';
import { ProtectedAdminRoute } from './ProtectedAdminRoute';

const AdminLogin = lazy(() => import('../../pages/admin/AdminLogin'));
const AdminOverview = lazy(() => import('../../pages/admin/AdminOverview'));
const AdminGallery = lazy(() => import('../../pages/admin/AdminGallery'));
const AdminAddPlace = lazy(() => import('../../pages/admin/AdminAddPlace'));
const AdminPlaces = lazy(() => import('../../pages/admin/AdminPlaces'));
const AdminLocationMap = lazy(() => import('../../pages/admin/AdminLocationMap'));
const AdminVillageInfo = lazy(() => import('../../pages/admin/AdminVillageInfo'));
const AdminDonations = lazy(() => import('../../pages/admin/AdminDonations'));
const AdminProfile = lazy(() => import('../../pages/admin/AdminProfile'));

function AdminLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF7E8] text-sm font-medium text-[#702B32]">
      Loading Bhalu Ratangarh Admin Portal...
    </div>
  );
}

export default function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <Suspense fallback={<AdminLoader />}>
        <Routes>
          <Route path="login" element={<AdminLogin />} />
          <Route element={<ProtectedAdminRoute />}>
            <Route index element={<AdminOverview />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="places/new" element={<AdminAddPlace />} />
            <Route path="places" element={<AdminPlaces />} />
            <Route path="map" element={<AdminLocationMap />} />
            <Route path="village-info" element={<AdminVillageInfo />} />
            <Route path="donations" element={<AdminDonations />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  );
}
