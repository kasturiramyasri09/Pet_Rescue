import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import DashboardOverview from './DashboardOverview';
import ActivePets from './ActivePets';
import AdoptionRequests from './AdoptionRequests';
import ChatRequests from './ChatRequests';
import RescueReports from './RescueReports';
import Users from './Users';
import AddPet from './AddPet';
import Logs from './Logs';
import ClaimDetails from '../../components/admin/ClaimDetails';

const AdminDashboard = () => {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <AdminSidebar />
      <div className="flex-1 ml-0 md:ml-64">
        <AdminHeader />
        <main className="min-h-screen pt-24 px-6 pb-16">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<DashboardOverview />} />
              <Route path="/pets" element={<ActivePets />} />
              <Route path="/adoption-requests" element={<AdoptionRequests />} />
              <Route path="/chat-requests" element={<ChatRequests />} />
              <Route path="/reports" element={<RescueReports />} />
              <Route path="/users" element={<Users />} />
              <Route path="/add-pet" element={<AddPet />} />
              <Route path="/logs" element={<Logs />} />
              <Route path="/claims/:id" element={<ClaimDetails />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;



