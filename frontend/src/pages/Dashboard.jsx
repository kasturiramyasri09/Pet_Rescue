import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  const quickActions = [
    { label: 'Report Lost Pet', icon: '🚨', path: '/report?type=lost' },
    { label: 'Report Found Pet', icon: '🦴', path: '/report?type=found' },
    { label: 'My Reports', icon: '📋', path: '/my-requests' },
    { label: 'Search Pets', icon: '🔍', path: '/browse' },
  ];

  const stats = [
    { label: 'Lost Pets Reported', value: '12', change: '+2 this week' },
    { label: 'Found Pets Reported', value: '8', change: '+1 this week' },
    { label: 'Adoption Requests', value: '5', change: '3 pending' },
    { label: 'Vaccination Reminders', value: '3', change: '1 urgent' },
  ];

  const featuredPets = [
    {
      name: 'Milo',
      breed: 'Indie Mix',
      location: 'Hyderabad',
      age: '2 yrs • Male',
      image:
        'https://images.unsplash.com/photo-1494256997604-768d1f608cac?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Chikoo',
      breed: 'Beagle',
      location: 'Bengaluru',
      age: '1.5 yrs • Female',
      image:
        'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Luna',
      breed: 'Golden Retriever',
      location: 'Mumbai',
      age: '3 yrs • Female',
      image:
        'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const events = [
    {
      title: 'Next Vaccine: Anti-Rabies',
      date: 'Due 3 Feb 2025',
      tag: 'Upcoming',
    },
    {
      title: 'Adoption Meet & Greet',
      date: '1 Dec 2024 • 4:00 PM',
      tag: 'Community',
    },
  ];

  const notifications = [
    { message: 'Lost pet report approved', time: '2h ago' },
    { message: 'A similar pet was found near you', time: '4h ago' },
    { message: 'Vaccination reminder: Anti-Rabies', time: 'Yesterday' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8F4F2] via-white to-[#FDF4F5] pt-16">
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
        {/* Welcome + Profile */}
        <section className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-500">
                Dashboard
              </p>
              <h1 className="mt-2 text-4xl font-semibold text-[#0C2B2C]">
                Welcome, {user?.name || 'Caregiver'} 👋
              </h1>
              <p className="mt-2 text-[#4A5562]">
                Here are your latest pet updates, reports, and reminders.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start">
              <button className="rounded-full bg-teal-50 p-3 text-teal-500 shadow-inner">
                🔔
              </button>
              <button className="rounded-full bg-[#0EA5A5] px-4 py-2 text-sm font-semibold text-white shadow-lg">
                Profile
              </button>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-[#0C2B2C]">Quick Access</h2>
              <p className="text-sm text-[#4A5562]">Handle your tasks in a tap</p>
            </div>
            <span className="text-sm font-semibold text-[#0EA5A5]">⚡ Live updates</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.path}
                className="flex items-center gap-4 rounded-2xl border border-teal-50 bg-[#E6F5F4] p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-3xl">{action.icon}</span>
                <div>
                  <p className="text-base font-semibold text-[#0C2B2C]">{action.label}</p>
                  <p className="text-xs text-[#4A5562]">Tap to open</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Stats + Events */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-[#0C2B2C]">Impact Overview</h2>
              <p className="text-sm text-[#0EA5A5]">Updated 5 mins ago</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-teal-50 bg-[#E6F5F4] p-4">
                  <p className="text-sm uppercase tracking-wide text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-[#0C2B2C]">{stat.value}</p>
                  <p className="text-xs font-semibold text-[#0EA5A5]">{stat.change}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#0EA5A5] p-6 text-white shadow-xl">
            <h2 className="text-2xl font-semibold">Reminders & Events</h2>
            <p className="text-sm text-teal-50/90">Stay on top of vaccinations and programs</p>
            <div className="mt-4 space-y-4">
              {events.map((event) => (
                <div key={event.title} className="rounded-2xl bg-white/15 p-4">
                  <p className="text-xs uppercase tracking-widest text-teal-100">{event.tag}</p>
                  <p className="mt-2 text-lg font-semibold">{event.title}</p>
                  <p className="text-sm text-teal-50">{event.date}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Pets */}
        <section className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-[#0C2B2C]">Featured Pets</h2>
              <p className="text-sm text-[#4A5562]">Adoptable pets curated for you</p>
            </div>
            <Link
              to="/browse"
              className="inline-flex items-center justify-center rounded-full border border-[#0EA5A5] px-5 py-2 text-sm font-semibold text-[#0EA5A5] transition hover:bg-[#E6F5F4]"
            >
              View All
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featuredPets.map((pet) => (
              <div
                key={pet.name}
                className="rounded-3xl border border-slate-100 shadow-md overflow-hidden bg-gradient-to-b from-white to-[#F0F7F6]"
              >
                <img src={pet.image} alt={pet.name} className="h-48 w-full object-cover" />
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-[#0C2B2C]">{pet.name}</h3>
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0EA5A5]">
                      Ready
                    </span>
                  </div>
                  <p className="text-sm text-[#4A5562]">{pet.breed}</p>
                  <p className="text-sm text-[#4A5562]">{pet.age}</p>
                  <p className="text-sm font-semibold text-[#0C2B2C]">{pet.location}</p>
                  <Link 
                    to="/browse"
                    className="mt-4 block w-full rounded-2xl bg-[#0EA5A5] py-2 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-[#0C8F90]"
                  >
                    Adopt Me
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-semibold text-[#0C2B2C]">Notifications</h2>
              <p className="text-sm text-[#4A5562]">Recent updates from the shelter</p>
            </div>
            <button className="text-sm font-semibold text-[#0EA5A5] hover:text-[#0C8F90]">
              Mark all read
            </button>
          </div>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.message}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#F5FBFB] p-4"
              >
                <div>
                  <p className="text-base font-semibold text-[#0C2B2C]">{notification.message}</p>
                  <p className="text-xs text-[#4A5562]">{notification.time}</p>
                </div>
                <span className="text-xs font-semibold uppercase text-[#0EA5A5]">New</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;



