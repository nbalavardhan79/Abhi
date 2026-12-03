import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import './App.css';
import { useEffect, useRef, useState } from 'react';

import Login from './Pages/Authentication/Login';
import OpInv from './Pages/Billing/OPBillingCreate';
import IpInv from './Pages/Billing/IPBillingCreate';
import Dashboard from './Pages/Dashboard/Dashboard';
import MenuManagement from './Pages/Administration/MenuManagement';
import UserInformation from './Pages/Administration/UserInformation';
import UserRolesAndPermissions from './Pages/Administration/UserRolesAndPermissions';
import OnBedPatients from './Pages/InPatient/OnBedPatients';
import PatientsList from './Pages/PatientSearch/PatientsList';
import OPCreate from './Pages/OutPatient/OPCreate';
import IPCreate from './Pages/InPatient/IPCreate';
import ZoneManagement from './Pages/Administration/ZoneManagement';
import AdvanceFinalBill from './Pages/AdvanceAndFinalBill/AdvanceFinalBill';
import Doctors from './Pages/Master/Doctors';
import Header from './Components/Header';
import Sidebar from './Components/Sidebar';

function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLoggingOutRef = useRef(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isLoginPage = location.pathname === '/';
  const isAuthenticated = !!localStorage.getItem("token");

  useEffect(() => {
    const onBackButton = async () => {
      if (isLoggingOutRef.current) return;
      if (!localStorage.getItem("token")) return;

      isLoggingOutRef.current = true;
      try {
        await fetch('/api/User/logout', { method: 'POST' });
      } catch {
        // ignore network errors; still clear client state
      }

      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      localStorage.removeItem("userName");
      localStorage.removeItem("userId");
      localStorage.removeItem("compId");
      sessionStorage.clear();

      navigate("/", { replace: true });
      window.location.reload();
    };

    // Fires when user navigates via browser back/forward buttons.
    window.addEventListener("popstate", onBackButton);
    return () => window.removeEventListener("popstate", onBackButton);
  }, [navigate]);

  if (isLoginPage) {
    return (
      <Routes>
            <Route path="/" element={<Login />} />
      </Routes>
    );
  }

  // Guard: after logout (including logout triggered by Back), user might hit Forward
  // and land on a protected URL in browser history. Force redirect to login.
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <Header toggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
      <div className='Main d-flex'>
        <Sidebar isOpen={isSidebarOpen} />
        <div className='Content'>
          <Routes>
            <Route path="/Dashboard" element={<Dashboard />} />
            <Route path="/MenuManagement" element={<MenuManagement />} />
            <Route path="/UserInformation" element={<UserInformation />} />
            <Route path="/UserRolesAndPermissions" element={<UserRolesAndPermissions />} />
            <Route path="/userrolesandpermissions" element={<UserRolesAndPermissions />} />
            <Route path="/UserRolesAndPermission" element={<UserRolesAndPermissions />} />
            <Route path="/userrolesandpermission" element={<UserRolesAndPermissions />} />
            <Route path="/OnBedPatients" element={<OnBedPatients />} />
            <Route path="/PatientsList" element={<PatientsList />} />
            <Route path="/OPCreate" element={<OPCreate />} />
            <Route path="/IPCreate" element={<IPCreate />} />
            <Route path="/ZoneManagement" element={<ZoneManagement />} />
            <Route path="/OPBillingCreate" element={<OpInv />} />
            <Route path="/IPBillingCreate" element={<IpInv />} />
            <Route path="/AdvanceFinalBill" element={<AdvanceFinalBill />} />
            <Route path="/DoctorMaster" element={<Doctors />} />
            <Route path="*" element={<Navigate to="/Dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
