"use client"; // This directive marks the component as a Client Component

import React, { useState, useEffect, useMemo } from 'react';
import { create } from 'zustand'; // Import create from zustand

// Re-defining the AuthState and useAuthStore for use in this component
// In a larger app, you might put this in a shared context/hook file
interface AuthState {
  isLoggedIn: boolean;
  userEmail: string | null;
  login: (email: string) => void;
  logout: () => void;
}

// Initialize state from localStorage
const getInitialAuthState = (): AuthState => {
  if (typeof window !== 'undefined') {
    const storedState = localStorage.getItem('auth-state');
    if (storedState) {
      try {
        const parsedState = JSON.parse(storedState);
        return {
          isLoggedIn: parsedState.isLoggedIn || false,
          userEmail: parsedState.userEmail || null,
          login: () => {}, // Placeholder, will be replaced by zustand
          logout: () => {}, // Placeholder, will be replaced by zustand
        };
      } catch (e) {
        console.error("Failed to parse auth state from localStorage", e);
        return { isLoggedIn: false, userEmail: null, login: () => {}, logout: () => {} };
      }
    }
  }
  return { isLoggedIn: false, userEmail: null, login: () => {}, logout: () => {} };
};

const useAuthStore = create<AuthState>((set) => ({
  ...getInitialAuthState(),
  login: (email: string) => set({ isLoggedIn: true, userEmail: email }),
  logout: () => set({ isLoggedIn: false, userEmail: null }),
}));

// Effect to persist state to localStorage whenever it changes
useAuthStore.subscribe((state) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth-state', JSON.stringify({
      isLoggedIn: state.isLoggedIn,
      userEmail: state.userEmail,
    }));
  }
});

// --- Content Components for Main Section ---

const DashboardContent: React.FC = () => (
  <div className="bg-white bg-opacity-10 p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center space-y-8">
    <h1 className="text-5xl font-extrabold mb-4">VM Service Dashboard</h1>
    <p className="text-xl text-gray-200">Manage your instances, monitor performance, and more.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
      {/* Example Cards */}
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg hover:bg-gray-600 transition duration-200">
        <h3 className="text-2xl font-semibold mb-2">Active Instances</h3>
        <p className="text-4xl font-bold text-teal-300">12</p>
      </div>
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg hover:bg-gray-600 transition duration-200">
        <h3 className="text-2xl font-semibold mb-2">CPU Utilization</h3>
        <p className="text-4xl font-bold text-cyan-300">65%</p>
      </div>
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg hover:bg-gray-600 transition duration-200">
        <h3 className="text-2xl font-semibold mb-2">Network Traffic</h3>
        <p className="text-4xl font-bold text-purple-300">2.5 TB</p>
      </div>
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg hover:bg-gray-600 transition duration-200">
        <h3 className="text-2xl font-semibold mb-2">Storage Used</h3>
        <p className="text-4xl font-bold text-orange-300">800 GB</p>
      </div>
    </div>
  </div>
);

// Sample data for endpoints
const initialEndpoints = [
  { id: 'vm-prod-01', name: 'Production Web Server', ipAddress: '192.168.1.10', status: 'Running', type: 'Web Server', region: 'us-east-1' },
  { id: 'vm-dev-03', name: 'Development DB', ipAddress: '192.168.1.11', status: 'Stopped', type: 'Database', region: 'us-west-2' },
  { id: 'vm-test-02', name: 'Testing App', ipAddress: '192.168.1.12', status: 'Running', type: 'Application', region: 'eu-central-1' },
  { id: 'vm-prod-02', name: 'Analytics Worker', ipAddress: '192.168.1.13', status: 'Running', type: 'Worker', region: 'us-east-1' },
  { id: 'vm-qa-01', name: 'QA Environment', ipAddress: '192.168.1.14', status: 'Maintenance', type: 'Application', region: 'ap-southeast-1' },
  { id: 'vm-stg-05', name: 'Staging API', ipAddress: '192.168.1.15', status: 'Running', type: 'API Gateway', region: 'eu-west-1' },
  { id: 'vm-dr-01', name: 'Disaster Recovery', ipAddress: '192.168.1.16', status: 'Stopped', type: 'Backup', region: 'us-east-1' },
  { id: 'vm-prod-11', name: 'Production Web Server', ipAddress: '192.168.1.10', status: 'Running', type: 'Web Server', region: 'us-east-1' },
  { id: 'vm-dev-13', name: 'Development DB', ipAddress: '192.168.1.11', status: 'Stopped', type: 'Database', region: 'us-west-2' },
  { id: 'vm-test-102', name: 'Testing App', ipAddress: '192.168.1.12', status: 'Running', type: 'Application', region: 'eu-central-1' },
  { id: 'vm-prod-012', name: 'Analytics Worker', ipAddress: '192.168.1.13', status: 'Running', type: 'Worker', region: 'us-east-1' },
  { id: 'vm-qa-011', name: 'QA Environment', ipAddress: '192.168.1.14', status: 'Maintenance', type: 'Application', region: 'ap-southeast-1' },
  { id: 'vm-stg-015', name: 'Staging API', ipAddress: '192.168.1.15', status: 'Running', type: 'API Gateway', region: 'eu-west-1' },
  { id: 'vm-dr-011', name: 'Disaster Recovery', ipAddress: '192.168.1.16', status: 'Stopped', type: 'Backup', region: 'us-east-1' },
];

const allColumns = [
  { id: 'id', label: 'ID', filterable: true },
  { id: 'name', label: 'Name', filterable: true },
  { id: 'ipAddress', label: 'IP Address', filterable: true },
  { id: 'status', label: 'Status', filterable: true },
  { id: 'type', label: 'Type', filterable: true },
  { id: 'region', label: 'Region', filterable: true },
];

const EndpointContent: React.FC = () => {
  const [endpoints] = useState(initialEndpoints);
  const [visibleColumnIds, setVisibleColumnIds] = useState(allColumns.map(col => col.id));
  const [filters, setFilters] = useState<{ [key: string]: string }>({});
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);

  // Filtered endpoints based on current filters
  const filteredEndpoints = useMemo(() => {
    return endpoints.filter(endpoint => {
      return allColumns.every(col => {
        if (col.filterable && filters[col.id]) {
          const filterValue = filters[col.id].toLowerCase();
          const cellValue = String(endpoint[col.id as keyof typeof endpoint]).toLowerCase();
          return cellValue.includes(filterValue);
        }
        return true;
      });
    });
  }, [endpoints, filters]);
    // Get the actual column objects for visible columns
    const visibleColumns = useMemo(() => {
      return allColumns.filter(col => visibleColumnIds.includes(col.id));
    }, [visibleColumnIds]);
  
    // Handle column visibility toggle
    const handleColumnToggle = (columnId: string) => {
      setVisibleColumnIds(prev =>
        prev.includes(columnId)
          ? prev.filter(id => id !== columnId)
          : [...prev, columnId]
      );
    };
  
    // Handle filter input change
    const handleFilterChange = (columnId: string, value: string) => {
      setFilters(prev => ({ ...prev, [columnId]: value }));
    };
  
    return (
      <div>
        {/* Controls: Column Selection & Filters */}
        <div className="flex flex-col md:flex-row justify-end items-center mb-6 space-y-4 md:space-y-0">
          {/* Column Visibility Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsColumnDropdownOpen(!isColumnDropdownOpen)}
              className="px-3 py-3 bg-teal-600 rounded-lg hover:bg-teal-700 transition duration-200 flex items-center space-x-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
            </button>
            {isColumnDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-lg shadow-xl py-2 z-30 text-left">
                {allColumns.map(col => (
                  <label key={col.id} className="flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visibleColumnIds.includes(col.id)}
                      onChange={() => handleColumnToggle(col.id)}
                      className="form-checkbox h-4 w-4 text-teal-600 transition duration-150 ease-in-out rounded"
                    />
                    <span className="ml-2">{col.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
  
        {/* Endpoints Table */}
        <div className="overflow-x-auto bg-gray-800 bg-opacity-70 rounded-xl shadow-lg p-4">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700 bg-opacity-80">
              <tr>
                {visibleColumns.map(col => (
                  <th
                    key={col.id}
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    {col.label}
                    {col.filterable && (
                      <input
                        type="text"
                        placeholder={`Filter ${col.label}...`}
                        value={filters[col.id] || ''}
                        onChange={(e) => handleFilterChange(col.id, e.target.value)}
                        className="mt-1 block w-full rounded-md bg-gray-600 border-gray-500 text-white shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm p-1"
                      />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredEndpoints.length > 0 ? (
                filteredEndpoints.map((endpoint) => (
                  <tr key={endpoint.id} className="hover:bg-gray-700 transition duration-150">
                    {visibleColumns.map(col => (
                      <td key={`${endpoint.id}-${col.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                        {String(endpoint[col.id as keyof typeof endpoint])}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={visibleColumns.length} className="px-6 py-4 text-center text-gray-400">
                    No endpoints found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

const TicketContent: React.FC = () => (
  <div className="bg-white bg-opacity-10 p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center space-y-8">
    <h1 className="text-5xl font-extrabold mb-4">Your VM Instances</h1>
    <p className="text-xl text-gray-200">View and manage all your virtual machine instances here.</p>
    <div className="mt-8 text-left">
      <ul className="space-y-4">
        <li className="bg-gray-700 bg-opacity-70 p-4 rounded-lg flex justify-between items-center">
          <span>VM-Prod-01 (Running)</span>
          <button className="px-4 py-2 bg-green-500 rounded-md hover:bg-green-600 transition">Details</button>
        </li>
        <li className="bg-gray-700 bg-opacity-70 p-4 rounded-lg flex justify-between items-center">
          <span>VM-Dev-03 (Stopped)</span>
          <button className="px-4 py-2 bg-red-500 rounded-md hover:bg-red-600 transition">Start</button>
        </li>
        <li className="bg-gray-700 bg-opacity-70 p-4 rounded-lg flex justify-between items-center">
          <span>VM-Test-02 (Running)</span>
          <button className="px-4 py-2 bg-green-500 rounded-md hover:bg-green-600 transition">Details</button>
        </li>
      </ul>
    </div>
  </div>
);

const AnalyticsContent: React.FC = () => (
  <div className="bg-white bg-opacity-10 p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center space-y-8">
    <h1 className="text-5xl font-extrabold mb-4">Performance Analytics</h1>
    <p className="text-xl text-gray-200">Deep dive into your VM performance metrics.</p>
    <div className="mt-8 text-left">
      <p className="text-lg text-gray-300">Graphs and charts would go here, showing historical data for CPU, memory, network, etc.</p>
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg h-64 flex items-center justify-center text-gray-400">
        [Placeholder for a beautiful chart]
      </div>
    </div>
  </div>
);

const VulnContent: React.FC = () => (
  <div className="bg-white bg-opacity-10 p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center space-y-8">
    <h1 className="text-5xl font-extrabold mb-4">Performance Analytics</h1>
    <p className="text-xl text-gray-200">Deep dive into your VM performance metrics.</p>
    <div className="mt-8 text-left">
      <p className="text-lg text-gray-300">Graphs and charts would go here, showing historical data for CPU, memory, network, etc.</p>
      <div className="bg-gray-700 bg-opacity-70 p-6 rounded-xl shadow-lg h-64 flex items-center justify-center text-gray-400">
        [Placeholder for a beautiful chart]
      </div>
    </div>
  </div>
);

const SettingsContent: React.FC = () => (
  <div className="bg-white bg-opacity-10 p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center space-y-8">
    <h1 className="text-5xl font-extrabold mb-4">Account Settings</h1>
    <p className="text-xl text-gray-200">Configure your preferences and security settings.</p>
    <div className="mt-8 text-left space-y-4">
      <div className="bg-gray-700 bg-opacity-70 p-4 rounded-lg">
        <label htmlFor="email-pref" className="block text-gray-300 text-sm font-bold mb-2">Notification Email:</label>
        <input
          type="email"
          id="email-pref"
          defaultValue="user@example.com"
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>
      <button className="px-6 py-3 bg-blue-500 rounded-lg hover:bg-blue-600 transition duration-200">Save Changes</button>
    </div>
  </div>
);


const VMServicePage: React.FC = () => {
  const { userEmail, logout, isLoggedIn } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  // New state to control which content is displayed in the main section
  const [activeContent, setActiveContent] = useState('dashboard'); // Default to dashboard


  // Log state on component render for debugging
  console.log('VMServicePage: isLoggedIn:', isLoggedIn, 'userEmail:', userEmail);

  const handleLogout = () => {
    logout();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-state');
    }
    window.location.href = window.location.origin + '/'; // Use absolute URL for robustness
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleGoToLogin = () => {
    window.location.href = window.location.origin + '/';
  };

  // Function to render the active content component
  const renderContentMain = () => {
    switch (activeContent) {
      case 'dashboard':
        return <DashboardContent />;
      case 'endpoint':
        return <EndpointContent />;
      case 'ticket':
        return <TicketContent />;
      case 'vuln':
          return <VulnContent />;
      case 'analytics':
        return <AnalyticsContent />;
      case 'settings':
        return <SettingsContent />;
      default:
        return <DashboardContent />; // Fallback
    }
  };

  // Conditional render based on login status
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center p-4 font-sans text-white">
        <div className="bg-white bg-opacity-10 backdrop-filter backdrop-blur-lg border border-white border-opacity-20 p-8 rounded-xl shadow-2xl w-full max-w-md text-center space-y-6">
          <h2 className="text-3xl font-extrabold mb-4">Access Denied</h2>
          <p className="text-lg text-gray-200">You are not logged in. Please log in to access this page.</p>
          <button
            onClick={handleGoToLogin}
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
      {/* Main layout with sidebar and content */}
      <div className="flex flex-grow">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 bg-gray-900 bg-opacity-90 backdrop-blur-lg text-white w-64 p-4 transform ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } transition-transform duration-300 ease-in-out z-10 md:relative md:translate-x-0 md:w-64`}
        >
          <nav className="mt-8">
            <ul>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('dashboard'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'dashboard' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  🏠 Dashboard
                </button>
              </li>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('endpoint'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'endpoint' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  📦 Endpoint
                </button>
              </li>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('vuln'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'vuln' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  📦 Vulnerabilties
                </button>
              </li>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('ticket'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'ticket' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  📦 Ticket
                </button>
              </li>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('analytics'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'analytics' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  📊 Analytics
                </button>
              </li>
              <li className="mb-4">
                <button
                  onClick={() => { setActiveContent('settings'); setIsSidebarOpen(false); }}
                  className={`flex items-center p-2 w-full text-left rounded-md ${activeContent === 'settings' ? 'bg-gray-700 text-teal-300' : 'hover:bg-gray-700'}`}
                >
                  ⚙️ Settings
                </button>
              </li>
            </ul>
          </nav>
        </aside>
  
        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center justify-center p-8 md:ml-0 transition-all duration-300">
          {renderContentMain()}
        </main>
      </div>
    </div>
  );
};

export default VMServicePage;
