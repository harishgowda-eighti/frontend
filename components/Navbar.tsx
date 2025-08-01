'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

// Heroicons Imports (Ensure these are installed)
import {
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  HomeIcon,
  CubeIcon,
  ShieldExclamationIcon,
  TicketIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  MagnifyingGlassCircleIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon, // Added for dropdown arrow
  ChevronUpIcon,   // Added for dropdown arrow
  UsersIcon,       // For User Management
  PuzzlePieceIcon, // For Integration
  ListBulletIcon,  // For Audit Logs
  WifiIcon,        // For Network Scanning
  GlobeAltIcon,    // For DAST Scanning
  CodeBracketIcon, // For SAST/SCA Scanning
  CloudIcon,       // For Cloud Scanning
  CommandLineIcon, // For Docker Image Scanning (or different icon if preferred)
  ServerStackIcon, // For Database Scanning
  LinkIcon,        // For API Scanning (use a different icon)
} from '@heroicons/react/24/outline';

import logo from '../public/images/logo.jpg';

interface NavbarProps {
  children: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({ children }) => {
  const { userEmail, logout, isLoggedIn } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsDropdownOpen, setIsSettingsDropdownOpen] = useState(false);
  const [isScanningDropdownOpen, setIsScanningDropdownOpen] = useState(false); // New state for Scanning dropdown
  const router = useRouter();
  const pathname = usePathname();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const settingsDropdownRef = useRef<HTMLLIElement>(null);
  const scanningDropdownRef = useRef<HTMLLIElement>(null); // Ref for scanning dropdown

  const [activeContent, setActiveContent] = useState('');

  // Effect to set active content based on the current path
  useEffect(() => {
    const path = pathname;
    if (path.startsWith('/dashboard')) {
      setActiveContent('dashboard');
    } else if (path.startsWith('/endpoint')) {
      setActiveContent('endpoint');
    } else if (path.startsWith('/ticket')) {
      setActiveContent('ticket');
    } else if (path.startsWith('/vulnerabilities')) {
      setActiveContent('vuln');
    } else if (path.startsWith('/analytics')) {
      setActiveContent('analytics');
    } else if (path.startsWith('/settings')) {
      setActiveContent('settings');
      setIsSettingsDropdownOpen(true);
    } else if (path.startsWith('/usermanagement')) {
      setActiveContent('usermanagement');
      setIsSettingsDropdownOpen(true);
    } else if (path.startsWith('/integration')) {
      setActiveContent('integration');
      setIsSettingsDropdownOpen(true);
    } else if (path.startsWith('/auditlogs')) {
      setActiveContent('auditlogs');
      setIsSettingsDropdownOpen(true);
    } else if (path.startsWith('/scanning')) {
      setActiveContent('scanning');
      setIsScanningDropdownOpen(true); // Open scanning dropdown if a sub-path is active
    } else if (path.startsWith('/networkscanning')) {
      setActiveContent('networkscanning');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/dastscanning')) {
      setActiveContent('dastscanning');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/sastscanning')) {
      setActiveContent('sastscanning');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/cloudscanning')) {
      setActiveContent('cloudscanning');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/dockerimage')) {
      setActiveContent('dockerimage');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/databasescanning')) {
      setActiveContent('databasescanning');
      setIsScanningDropdownOpen(true);
    } else if (path.startsWith('/apiscanning')) {
      setActiveContent('apiscanning');
      setIsScanningDropdownOpen(true);
    }
    else {
      setActiveContent('dashboard');
    }
  }, [pathname]);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close sidebar on outside click for mobile overlay
  useEffect(() => {
    const handleClickOutsideSidebar = (event: MouseEvent) => {
      const hamburgerButton = document.querySelector('[aria-label="Toggle Sidebar"]');
      if (isSidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node) && !(hamburgerButton && hamburgerButton.contains(event.target as Node))) {
        setIsSidebarOpen(false);
      }
    };

    if (isSidebarOpen) {
      document.addEventListener('mousedown', handleClickOutsideSidebar);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideSidebar);
    };
  }, [isSidebarOpen]);

  // Close settings dropdown on outside click (only if it's open)
  useEffect(() => {
    const handleClickOutsideSettings = (event: MouseEvent) => {
      if (isSettingsDropdownOpen && settingsDropdownRef.current && !settingsDropdownRef.current.contains(event.target as Node)) {
        setIsSettingsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutsideSettings);
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideSettings);
    };
  }, [isSettingsDropdownOpen]);

  // Close scanning dropdown on outside click (only if it's open)
  useEffect(() => {
    const handleClickOutsideScanning = (event: MouseEvent) => {
      if (isScanningDropdownOpen && scanningDropdownRef.current && !scanningDropdownRef.current.contains(event.target as Node)) {
        setIsScanningDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutsideScanning);
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideScanning);
    };
  }, [isScanningDropdownOpen]);


  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleSettingsDropdown = () => {
    setIsSettingsDropdownOpen(!isSettingsDropdownOpen);
  };

  const toggleScanningDropdown = () => { // New function to toggle scanning dropdown
    setIsScanningDropdownOpen(!isScanningDropdownOpen);
  };

  const handleLogout = () => {
    logout();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-state');
    }
    router.push('/');
  };

  const NavLink: React.FC<{ href: string; label: string; icon: React.ReactNode; isActive: boolean; onClick?: () => void }> = ({ href, label, icon, isActive, onClick }) => (
    <li className="mb-2">
      <Link
        href={href}
        onClick={() => {
          setIsSidebarOpen(false);
          if (onClick) onClick();
        }}
        className={`
          flex items-center p-3 rounded-xl transition-all duration-200 ease-in-out
          font-medium text-lg
          ${isActive
            ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg transform scale-[1.02]'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white transform hover:scale-[1.01]'
          }
        `}
      >
        <span className="mr-3 text-2xl">{icon}</span>
        <span>{label}</span>
      </Link>
    </li>
  );

  const SubmenuLink: React.FC<{ href: string; label: string; icon: React.ReactNode; isActive: boolean }> = ({ href, label, icon, isActive }) => (
    <li>
      <Link
        href={href}
        onClick={() => {
          setIsSidebarOpen(false);
          setIsSettingsDropdownOpen(false); // Close settings dropdown if it's a settings sub-item
          setIsScanningDropdownOpen(false); // Close scanning dropdown if it's a scanning sub-item
        }}
        className={`
          flex items-center p-2 rounded-lg transition-all duration-200 ease-in-out
          text-sm ml-8 my-1
          ${isActive
            ? 'bg-gray-600 text-teal-300'
            : 'text-gray-400 hover:bg-gray-700 hover:text-white'
          }
        `}
      >
        <span className="mr-2 text-xl">{icon}</span>
        <span>{label}</span>
      </Link>
    </li>
  );


  return (
    <div className="min-h-screen flex flex-col bg-gray-900 font-sans text-gray-100">

      <header className="w-full bg-gray-800 bg-opacity-70 backdrop-filter backdrop-blur-xl p-4 md:px-8 flex justify-between items-center shadow-2xl relative z-20 border-b border-gray-700">
        {isLoggedIn && (
          <button
            onClick={toggleSidebar}
            aria-label="Toggle Sidebar"
            className="p-2 rounded-lg text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-colors duration-200 md:hidden"
          >
            {isSidebarOpen ? (
              <XMarkIcon className="h-7 w-7" />
            ) : (
              <Bars3Icon className="h-7 w-7" />
            )}
          </button>
        )}
        <div className="flex items-center flex-grow md:flex-grow-0">
          <Image
            src={logo}
            alt="Company Logo"
            width={48}
            height={48}
            className="rounded-full shadow-md"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "https://placehold.co/48x48/555555/FFFFFF?text=VM";
            }}
          />
          <h1 className="text-3xl font-extrabold ml-4 tracking-tight text-white hidden md:block">VM Service</h1>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleDropdown}
            className="flex items-center space-x-2 p-2 rounded-full bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
          >
            <UserCircleIcon className="h-9 w-9 text-blue-300" />
            <span className="hidden md:block text-gray-200 font-semibold">{userEmail || 'Guest'}</span>
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-gray-800 rounded-xl shadow-2xl py-3 z-30 transform origin-top-right animate-fade-in-down border border-gray-700">
              {userEmail && (
                <div className="px-5 py-2 text-sm text-gray-300 border-b border-gray-700 mb-2">
                  <span className="block font-medium">Logged in as:</span>
                  <span className="font-bold text-white break-words">{userEmail}</span>
                </div>
              )}
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-5 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 flex items-center gap-2"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  Logout
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full text-left px-5 py-2 text-sm text-teal-400 hover:bg-gray-700 hover:text-teal-300 flex items-center gap-2"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  Login
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area: Sidebar + Page Content */}
      <div className="flex flex-grow relative">

        {/* Sidebar */}
        {isLoggedIn && (
          <>
            {/* Mobile Overlay (visible only on small screens when sidebar is open) */}
            {isSidebarOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
                onClick={toggleSidebar}
                aria-hidden="true"
              ></div>
            )}

            <aside
              ref={sidebarRef}
              className={`
                flex-shrink-0 transition-transform duration-300 ease-in-out
                bg-gray-800 bg-opacity-95 backdrop-blur-xl text-white p-6 shadow-2xl

                // Mobile-specific (fixed overlay behavior)
                fixed top-0 left-0 h-full z-50 w-72 // Set mobile width here
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}

                // Desktop-specific (static, always visible behavior)
                md:relative md:translate-x-0 md:h-auto md:min-h-full md:block md:w-64 md:z-auto // Set desktop width here
              `}
            >
              {/* Close button for mobile sidebar (only visible on mobile when open) */}
              {isSidebarOpen && (
                <button
                  onClick={toggleSidebar}
                  className="absolute top-4 right-4 p-2 rounded-full text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-400 md:hidden"
                  aria-label="Close Sidebar"
                >
                  <XMarkIcon className="h-7 w-7" />
                </button>
              )}
              <nav className="mt-8">
                <ul>
                  <NavLink href="/dashboard" label="Dashboard" icon={<HomeIcon />} isActive={activeContent === 'dashboard'} />
                  <NavLink href="/endpoint" label="Endpoint" icon={<CubeIcon />} isActive={activeContent === 'endpoint'} />
                  <NavLink href="/vulnerabilities" label="Vulnerabilities" icon={<ShieldExclamationIcon />} isActive={activeContent === 'vuln'} />
                  <NavLink href="/ticket" label="Ticket" icon={<TicketIcon />} isActive={activeContent === 'ticket'} />
                  <NavLink href="/analytics" label="Analytics" icon={<ChartBarIcon />} isActive={activeContent === 'analytics'} />

                  {/* Scanning with Dropdown */}
                  <li className="mb-2" ref={scanningDropdownRef}>
                    <button
                      onClick={toggleScanningDropdown}
                      className={`
                        flex items-center justify-between w-full p-3 rounded-xl transition-all duration-200 ease-in-out
                        font-medium text-lg
                        ${isScanningDropdownOpen ||
                         activeContent === 'scanning' ||
                         activeContent === 'networkscanning' ||
                         activeContent === 'dastscanning' ||
                         activeContent === 'sastscanning' ||
                         activeContent === 'cloudscanning' ||
                         activeContent === 'dockerimage' ||
                         activeContent === 'databasescanning' ||
                         activeContent === 'apiscanning'
                          ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg transform scale-[1.02]'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white transform hover:scale-[1.01]'
                        }
                      `}
                    >
                      <div className="flex items-center">
                        <span className="mr-3 text-2xl"><MagnifyingGlassCircleIcon /></span>
                        <span>Scanning</span>
                      </div>
                      {isScanningDropdownOpen ? (
                        <ChevronUpIcon className="h-5 w-5 ml-2" />
                      ) : (
                        <ChevronDownIcon className="h-5 w-5 ml-2" />
                      )}
                    </button>
                    {isScanningDropdownOpen && (
                      <ul className="mt-2 space-y-1">
                        <SubmenuLink
                          href="/networkscanning"
                          label="Network"
                          icon={<WifiIcon />}
                          isActive={activeContent === 'networkscanning'}
                        />
                        <SubmenuLink
                          href="/dastscanning"
                          label="DAST"
                          icon={<GlobeAltIcon />}
                          isActive={activeContent === 'dastscanning'}
                        />
                        <SubmenuLink
                          href="/sastscanning"
                          label="SAST/SCA"
                          icon={<CodeBracketIcon />}
                          isActive={activeContent === 'sastscanning'}
                        />
                         <SubmenuLink
                          href="/cloudscanning"
                          label="Cloud"
                          icon={<CloudIcon />}
                          isActive={activeContent === 'cloudscanning'}
                        />
                         <SubmenuLink
                          href="/dockerimage"
                          label="Docker Image"
                          icon={<CommandLineIcon />}
                          isActive={activeContent === 'dockerimage'}
                        />
                         <SubmenuLink
                          href="/databasescanning"
                          label="Database"
                          icon={<ServerStackIcon />}
                          isActive={activeContent === 'databasescanning'}
                        />
                         <SubmenuLink
                          href="/apiscanning"
                          label="API"
                          icon={<LinkIcon />} // For API Scanning
                          isActive={activeContent === 'apiscanning'}
                        />
                      </ul>
                    )}
                  </li>

                  {/* Settings with Dropdown */}
                  <li className="mb-2" ref={settingsDropdownRef}>
                    <button
                      onClick={toggleSettingsDropdown}
                      className={`
                        flex items-center justify-between w-full p-3 rounded-xl transition-all duration-200 ease-in-out
                        font-medium text-lg
                        ${isSettingsDropdownOpen || activeContent === 'settings' || activeContent === 'usermanagement' || activeContent === 'integration' || activeContent === 'auditlogs'
                          ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg transform scale-[1.02]'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white transform hover:scale-[1.01]'
                        }
                      `}
                    >
                      <div className="flex items-center">
                        <span className="mr-3 text-2xl"><Cog6ToothIcon /></span>
                        <span>Settings</span>
                      </div>
                      {isSettingsDropdownOpen ? (
                        <ChevronUpIcon className="h-5 w-5 ml-2" />
                      ) : (
                        <ChevronDownIcon className="h-5 w-5 ml-2" />
                      )}
                    </button>
                    {isSettingsDropdownOpen && (
                      <ul className="mt-2 space-y-1">
                        <SubmenuLink
                          href="/usermanagement"
                          label="User Management"
                          icon={<UsersIcon />}
                          isActive={activeContent === 'usermanagement'}
                        />
                        <SubmenuLink
                          href="/integration"
                          label="Integration"
                          icon={<PuzzlePieceIcon />}
                          isActive={activeContent === 'integration'}
                        />
                        <SubmenuLink
                          href="/auditlogs"
                          label="Audit Logs"
                          icon={<ListBulletIcon />}
                          isActive={activeContent === 'auditlogs'}
                        />
                      </ul>
                    )}
                  </li>
                </ul>
              </nav>
            </aside>
          </>
        )}

        {/* Main Content Area where `children` (page content) is rendered */}
        <main className={`flex-grow p-6 md:p-8 overflow-y-auto ${isLoggedIn ? '' : 'w-full'}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Navbar;