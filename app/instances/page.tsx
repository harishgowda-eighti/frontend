"use client"; // This directive marks the component as a Client Component

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';// Import the shared auth store
import { useRouter } from 'next/navigation'; // Import useRouter for navigation

// Mock Data for VM Instances
const initialInstances = [
  { id: 'vm-001', name: 'Web-Server-Prod', status: 'Running', region: 'us-east-1', ipAddress: '192.168.1.10', cpu: '4 vCPU', memory: '8 GB' },
  { id: 'vm-002', name: 'DB-Server-Dev', status: 'Stopped', region: 'us-west-2', ipAddress: '192.168.1.11', cpu: '2 vCPU', memory: '4 GB' },
  { id: 'vm-003', name: 'Analytics-Node', status: 'Running', region: 'eu-central-1', ipAddress: '192.168.1.12', cpu: '8 vCPU', memory: '16 GB' },
  { id: 'vm-004', name: 'Load-Balancer', status: 'Running', region: 'us-east-1', ipAddress: '192.168.1.13', cpu: '2 vCPU', memory: '2 GB' },
  { id: 'vm-005', name: 'Dev-Sandbox', status: 'Stopped', region: 'ap-southeast-1', ipAddress: '192.168.1.14', cpu: '1 vCPU', memory: '2 GB' },
  { id: 'vm-006', name: 'Backup-Server', status: 'Running', region: 'us-west-2', ipAddress: '192.168.1.15', cpu: '4 vCPU', memory: '8 GB' },
  { id: 'vm-007', name: 'Monitoring-Agent', status: 'Running', region: 'eu-central-1', ipAddress: '192.168.1.16', cpu: '1 vCPU', memory: '1 GB' },
];

const InstancesPage: React.FC = () => {
  const router = useRouter();
  const { userEmail, logout, isLoggedIn } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Table State
  const [data, setData] = useState(initialInstances);
  const [filters, setFilters] = useState<{ [key: string]: string }>({}); // Stores filter values for each column
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
    id: true,
    name: true,
    status: true,
    region: true,
    ipAddress: true,
    cpu: true,
    memory: true,
  });
  const [showColumnSelector, setShowColumnSelector] = useState(false); // State for column selector dropdown

  // Define all possible columns and their display names
  const allColumns = [
    { key: 'id', name: 'ID' },
    { key: 'name', name: 'Name' },
    { key: 'status', name: 'Status' },
    { key: 'region', name: 'Region' },
    { key: 'ipAddress', name: 'IP Address' },
    { key: 'cpu', name: 'CPU' },
    { key: 'memory', name: 'Memory' },
  ];

  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn && typeof window !== 'undefined') {
      console.log('InstancesPage: Not logged in, redirecting to /');
      router.replace('/');
    }
  }, [isLoggedIn, router]);

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Handle filter change for a specific column
  const handleFilterChange = (columnKey: string, value: string) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [columnKey]: value,
    }));
  };

  // Toggle column visibility
  const toggleColumnVisibility = (columnKey: string) => {
    setColumnVisibility((prevVisibility) => ({
      ...prevVisibility,
      [columnKey]: !prevVisibility[columnKey],
    }));
  };

  // Filtered data based on current filters
  const filteredData = data.filter((row) => {
    return allColumns.every((column) => {
      const filterValue = filters[column.key]?.toLowerCase();
      const rowValue = String(row[column.key as keyof typeof row]).toLowerCase();
      return !filterValue || rowValue.includes(filterValue);
    });
  });

  // Handle click on column header to add/toggle filter input
  const handleColumnHeaderClick = (columnKey: string) => {
    // If a filter already exists for this column, clear it. Otherwise, set it to empty string to show input.
    setFilters((prevFilters) => {
      const newFilters = { ...prevFilters };
      if (newFilters[columnKey]) {
        delete newFilters[columnKey]; // Remove filter if already present
      } else {
        newFilters[columnKey] = ''; // Add empty filter to show input
      }
      return newFilters;
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center p-4 font-sans text-white">
        <div className="bg-white bg-opacity-10 backdrop-filter backdrop-blur-lg border border-white border-opacity-20 p-8 rounded-xl shadow-2xl w-full max-w-md text-center space-y-6">
          <h2 className="text-3xl font-extrabold mb-4">Access Denied</h2>
          <p className="text-lg text-gray-200">You are not logged in. Redirecting to login page...</p>
          <button
            onClick={() => router.replace('/')}
            className="mt-6 px-8 py-3 bg-red-700 hover:bg-red-800 text-white font-bold rounded-lg shadow-md transition duration-200 ease-in-out transform hover:-translate-y-1"
          >
            Go to Login Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 to-cyan-700 flex flex-col font-sans text-white">
      {/* Header */}
      <header className="w-full bg-gray-800 bg-opacity-50 backdrop-filter backdrop-blur-lg p-4 flex justify-between items-center shadow-lg relative z-20">
        {/* Menu Expander / Hamburger Icon */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md text-gray-200 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200 md:hidden"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            {isSidebarOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* Logo on Left */}
        <div className="flex items-center absolute left-1/2 transform -translate-x-1/2 md:relative md:left-0 md:transform-none">
          <img
            src="/images/company-logo.png" // Path to your logo in the public/images folder
            alt="Company Logo"
            className="h-10 w-auto rounded-full" // h-10 is approximately 1 inch
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "https://placehold.co/40x40/FFFFFF/000000?text=Logo";
            }}
          />
          <h1 className="text-2xl font-bold ml-4 text-gray-100 hidden md:block">VM Instances</h1> {/* Changed title */}
        </div>

        {/* User Dropdown on Right */}
        <div className="relative">
          <button
            onClick={toggleDropdown}
            className="flex items-center space-x-2 p-2 rounded-full hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-400 transition duration-200"
          >
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span className="font-semibold text-lg hidden sm:block">{userEmail || 'Guest'}</span>
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-lg shadow-xl py-2 z-30">
              <div className="px-4 py-2 text-sm text-gray-200 border-b border-gray-600">
                Logged in as: <span className="font-bold block">{userEmail || 'N/A'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-sm text-red-300 hover:bg-gray-600 hover:text-red-100 transition duration-150 rounded-b-lg"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area with Sidebar */}
      <div className="flex flex-grow">
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 bg-gray-900 bg-opacity-90 backdrop-filter backdrop-blur-lg text-white w-64 p-4 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out z-10 md:relative md:translate-x-0 md:flex-shrink-0 md:w-64`}>
          <nav className="mt-8">
            <ul>
              <li className="mb-4">
                <a href="/vm-service" className="flex items-center p-2 rounded-md hover:bg-gray-700 transition duration-200">
                  <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m0 0l7 7m-4 4v-10a1 1 0 00-1-1h-3"></path></svg>
                  Dashboard
                </a>
              </li>
              <li className="mb-4">
                <a href="/instances" className="flex items-center p-2 rounded-md bg-gray-700 transition duration-200"> {/* Active link */}
                  <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1v-3m-6.49 10l4.24-4.24m-4.24 4.24l4.24-4.24m-4.24 4.24l4.24-4.24M12 21h7.5A2.25 2.25 0 0021 18.75V10.5a2.25 2.25 0 00-2.25-2.25H15M12 21v-7.5m-4.5 0H12"></path></svg>
                  Instances
                </a>
              </li>
              <li className="mb-4">
                <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-700 transition duration-200">
                  <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Analytics
                </a>
              </li>
              <li className="mb-4">
                <a href="#" className="flex items-center p-2 rounded-md hover:bg-gray-700 transition duration-200">
                  <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.515-1.355 2.607-1.355 3.122 0l.942 2.478a1 1 0 00.928.674h2.773c1.472 0 2.043 1.834.872 2.722l-2.245 1.705a1 1 0 00-.374 1.145l.942 2.478c.515 1.355-1.577 1.355-2.092 0l-2.245-1.705a1 1 0 00-1.145-.374l-2.478.942c-1.355.515-1.355-1.577 0-2.092l1.705-2.245a1 1 0 00-.374-1.145l-2.478-.942c-1.355-.515-1.355-2.607 0-3.122l2.478-.942a1 1 0 00.674-.928h2.773a1 1 0 00.928-.674z"></path></svg>
                  Settings
                </a>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Overlay for small screens when sidebar is open */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-0 md:hidden"
            onClick={toggleSidebar} // Close sidebar when clicking outside
          ></div>
        )}

        {/* Main Content */}
        <main className={`flex-grow flex flex-col items-center p-8 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:ml-64' : ''}`}>
          <div className="bg-white bg-opacity-10 backdrop-filter backdrop-blur-lg border border-white border-opacity-20 p-10 rounded-3xl shadow-2xl w-full max-w-4xl text-center space-y-8">
            <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">
              VM Instances
            </h1>
            <p className="text-xl text-gray-200">
              View and manage your virtual machine instances.
            </p>

            {/* Column Visibility Selector */}
            <div className="relative inline-block text-left mb-6">
              <button
                onClick={() => setShowColumnSelector(!showColumnSelector)}
                className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-gray-700 text-sm font-medium text-white hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Show/Hide Columns
                <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>

              {showColumnSelector && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-30">
                  <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                    {allColumns.map((col) => (
                      <label key={col.key} className="flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={columnVisibility[col.key]}
                          onChange={() => toggleColumnVisibility(col.key)}
                          className="form-checkbox h-4 w-4 text-indigo-600 transition duration-150 ease-in-out"
                        />
                        <span className="ml-2">{col.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Instances Table */}
            <div className="overflow-x-auto w-full rounded-lg shadow-xl border border-gray-700">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                  <tr>
                    {allColumns.map((column) =>
                      columnVisibility[column.key] && (
                        <th
                          key={column.key}
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                          onClick={() => handleColumnHeaderClick(column.key)}
                        >
                          {column.name}
                          {filters[column.key] !== undefined && ( // Show filter icon if filter is active
                            <svg className="inline-block ml-2 h-4 w-4 text-indigo-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd"></path></svg>
                          )}
                        </th>
                      )
                    )}
                  </tr>
                  {/* Filter Row */}
                  <tr>
                    {allColumns.map((column) =>
                      columnVisibility[column.key] && (
                        <th key={`filter-${column.key}`} className="px-6 py-2">
                          {filters[column.key] !== undefined && ( // Only show input if filter is active for this column
                            <input
                              type="text"
                              placeholder={`Filter ${column.name}...`}
                              value={filters[column.key] || ''}
                              onChange={(e) => handleFilterChange(column.key, e.target.value)}
                              className="w-full p-1 border border-gray-600 rounded-md bg-gray-900 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                            />
                          )}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {filteredData.length > 0 ? (
                    filteredData.map((instance) => (
                      <tr key={instance.id} className="hover:bg-gray-700 transition-colors duration-150">
                        {allColumns.map((column) =>
                          columnVisibility[column.key] && (
                            <td key={`${instance.id}-${column.key}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                              {instance[column.key as keyof typeof instance]}
                            </td>
                          )
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={allColumns.filter(col => columnVisibility[col.key]).length} className="px-6 py-4 text-center text-gray-400">
                        No instances found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default InstancesPage;