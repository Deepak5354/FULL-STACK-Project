import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout/AuthLayout';
import Landing from '../pages/Landing/Landing';
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import Dashboard from '../pages/Dashboard/Dashboard';
import APIs from '../pages/APIs/APIs';
import APIUsage from '../pages/APIUsage/APIUsage';
import CreateAPI from '../pages/APIs/CreateAPI';
import APIDetails from '../pages/APIs/APIDetails';
import Monitoring from '../pages/Monitoring/Monitoring';
import Incidents from '../pages/Incidents/Incidents';
import IncidentDetails from '../pages/Incidents/IncidentDetails';
import Analytics from '../pages/Analytics/Analytics';
import Logs from '../pages/Logs/Logs';
import LogDetails from '../pages/Logs/LogDetails';
import APIKeys from '../pages/APIKeys/APIKeys';
import Contracts from '../pages/Contracts/Contracts';
import Replay from '../pages/Replay/Replay';
import Team from '../pages/Team/Team';
import Settings from '../pages/Settings/Settings';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="apis" element={<APIs />} />
        <Route path="api-usage" element={<APIUsage />} />
        <Route path="apis/create" element={<CreateAPI />} />
        <Route path="apis/:id" element={<APIDetails />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="incidents" element={<Incidents />} />
        <Route path="incidents/:id" element={<IncidentDetails />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="logs" element={<Logs />} />
        <Route path="logs/:id" element={<LogDetails />} />
        <Route path="api-keys" element={<APIKeys />} />
        <Route path="contracts" element={<Contracts />} />
        <Route path="replay" element={<Replay />} />
        <Route path="team" element={<Team />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
