import React, { useContext, useEffect, useState } from "react";
import { AppContent } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Building2,
  Clock,
  MapPin,
  Layers,
  CheckCircle2,
  Activity,
  LogOut,
} from "lucide-react";
import axios from "axios";

const UserDashboard = () => {
  const { setIsLoggedIn, services, getAllServices, backendURL, userData , organization , setOrganization} = useContext(AppContent);
  const navigate = useNavigate();

  useEffect(() => {
    getAllServices();
    if (userData.role === "organization") {
      fetchOrganization();
    }
  }, []);

  const fetchOrganization = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.get(backendURL + "/api/org/me");
      if (data.success) {
        setOrganization(data.organization);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleJoinQueue = async (id) => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendURL + `/api/queues/${id}/join`);
      if (data.success) {
        navigate(`/queues/${id}`);
        toast.success(data.message);
      } else {
        toast.error(data.message || "Failed to join queue");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to join queue";
      toast.error(errorMessage);
      console.error("Error joining queue:", error);
    }
  };

  const logoutUser = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendURL + "/api/auth/user/logout");
      if (data.success) {
        setIsLoggedIn(false);
        navigate("/");
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const userName = userData.name;
  const userInitial = userName.charAt(0).toUpperCase();

  const totalServices = services?.length || 0;
  const activeServices = services?.filter((s) => s.isActive).length || 0;

  // Show setup org button if user is org but has no org created
  const showSetupOrgButton =
    userData.role === "organization" && !organization;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 font-sans">
      {/* Header */}
      <header className="flex justify-between items-center max-w-7xl mx-auto px-6 py-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">
          Dashboard <span className="text-blue-600">Overview</span>
        </h2>

        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 text-white font-semibold shadow">
            {userInitial}
          </div>
          <button
            onClick={logoutUser}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-red-100 text-red-600 hover:bg-red-200 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Greeting */}
        <section className="mb-10 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900">
              Welcome back,{" "}
              <span className="text-blue-600">{userName} 👋</span>
            </h2>
            <p className="text-gray-600 mt-2 text-base">
              Explore and manage your service queues with a single click.
            </p>
          </div>

          {showSetupOrgButton && (
            <button
              onClick={() => navigate("/organization/register")}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
            >
              Setup Your Organization
            </button>
          )}
        </section>

        {/* Stats Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div className="bg-white shadow-sm hover:shadow-md border border-gray-100 p-6 rounded-2xl transition">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-500 font-medium">Total Services</p>
              <Layers className="text-blue-600" size={20} />
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900">{totalServices}</h3>
          </div>

          <div className="bg-white shadow-sm hover:shadow-md border border-gray-100 p-6 rounded-2xl transition">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-500 font-medium">Active Services</p>
              <CheckCircle2 className="text-green-600" size={20} />
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900">{activeServices}</h3>
          </div>

          <div className="bg-white shadow-sm hover:shadow-md border border-gray-100 p-6 rounded-2xl transition">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-500 font-medium">Recently Added</p>
              <Activity className="text-purple-600" size={20} />
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900">
              {services?.slice(-3).length || 0}
            </h3>
          </div>
        </section>

        {/* Available Services */}
        <section>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-semibold text-gray-900">Available Services</h3>
            <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition">
              View All
            </button>
          </div>

          {services && services.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service._id}
                  className="bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                >
                  {/* Header */}
                  <div className="h-28 bg-gradient-to-r from-blue-600 to-indigo-500 relative">
                    <div className="absolute top-3 right-3 text-xs px-2 py-1 rounded-full bg-white/90 text-blue-700 font-semibold shadow-sm">
                      {service.isActive ? "Active" : "Inactive"}
                    </div>
                    <div className="absolute bottom-3 left-4 text-white">
                      <h4 className="text-lg font-semibold">{service.name}</h4>
                      <p className="text-xs opacity-90 line-clamp-1">{service.description}</p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex flex-col justify-between">
                    <div className="space-y-3 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-blue-600" />
                        <span className="font-medium">{service.organization?.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <MapPin size={16} />
                        <span>{service.organization?.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock size={16} className="text-blue-600" />
                        <span>~{service.averageTimePerCustomer} mins / customer</span>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => handleJoinQueue(service._id)}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold py-2.5 rounded-xl shadow hover:from-blue-700 hover:to-blue-600 transition-all"
                      >
                        Join Queue
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-10">No services available right now.</p>
          )}
        </section>
      </div>
    </main>
  );
};

export default UserDashboard;
