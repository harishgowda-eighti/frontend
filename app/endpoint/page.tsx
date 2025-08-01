'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';

// Define types
interface Endpoint {
  id: string;
  name: string;
  ipAddress: string;
  status: 'Running' | 'Stopped' | 'Maintenance';
  type: string;
  region: string;
  osVersion?: string;
  category: 'Critical' | 'High' | 'Medium' | 'Low' | 'Non-Critical';
  networkExposure: 'Internal' | 'External';
  // New properties for endpoint details
  cloudName: 'AWS' | 'Azure' | 'GCP' | 'On-Prem'; // Cloud provider or On-Prem
  resourceId?: string; // Cloud resource ID (e.g., i-1234567890abcdef0)
  dns?: string; // DNS name
  businessUnit?: string; // e.g., Marketing, Engineering
  teamName?: string; // e.g., SRE-Team-A
  owner?: string; // e.g., "John Doe"
  lastSeenHostname?: string; // Last known hostname, might differ from 'name'
}

interface InstalledSoftware {
  id: string;
  endpointId: string;
  library: string;
  version: string;
  installDate?: string;
}

interface GroupedSoftware {
  library: string;
  totalEndpoints: number;
  summaryVersion: string;
  endpoints: Array<{
    installId: string;
    endpointId: string;
    endpointName: string;
    endpointIp: string;
    version: string;
    installDate?: string;
    // Include all new endpoint properties here for child view
    cloudName: Endpoint['cloudName'];
    resourceId?: string;
    dns?: string;
    businessUnit?: string;
    teamName?: string;
    owner?: string;
    lastSeenHostname?: string;
    // --- FIX 1: Add category and networkExposure to child endpoints type ---
    category?: Endpoint['category'];
    networkExposure?: Endpoint['networkExposure'];
  }>;
}

interface Column {
  id: keyof Endpoint | keyof InstalledSoftware | string;
  label: string;
  filterable: boolean;
  sortable: boolean;
  isChildColumn?: boolean;
}

// --- MOCK DATA ---
const initialEndpoints: Endpoint[] = [
  { id: 'vm-prod-01', name: 'Web-Prod-US', ipAddress: '192.168.1.10', status: 'Running', type: 'Web Server', region: 'us-east-1', osVersion: 'Ubuntu 22.04 LTS', category: 'Critical', networkExposure: 'External', cloudName: 'AWS', resourceId: 'i-0a1b2c3d4e5f6g7h8', dns: 'web-prod-us.example.com', businessUnit: 'E-commerce', teamName: 'Web Ops', owner: 'Alice Smith', lastSeenHostname: 'ip-192-168-1-10' },
  { id: 'vm-dev-03', name: 'Dev-DB-EU', ipAddress: '192.168.1.11', status: 'Stopped', type: 'Database', region: 'eu-west-2', osVersion: 'CentOS 7', category: 'Non-Critical', networkExposure: 'Internal', cloudName: 'Azure', resourceId: 'azure-db-dev-123', dns: 'devdb.internal.local', businessUnit: 'Development', teamName: 'Dev DB', owner: 'Bob Johnson', lastSeenHostname: 'devdb01' },
  { id: 'vm-test-02', name: 'Test-App-APAC', ipAddress: '192.168.1.12', status: 'Running', type: 'Application', region: 'ap-southeast-1', osVersion: 'Windows Server 2019', category: 'Medium', networkExposure: 'Internal', cloudName: 'GCP', resourceId: 'gcp-app-test-xyz', dns: 'testapp.int.example.net', businessUnit: 'QA', teamName: 'QA Infra', owner: 'Charlie Brown', lastSeenHostname: 'testapp-02' },
  { id: 'vm-prod-02', name: 'Analytics-Worker', ipAddress: '192.168.1.13', status: 'Running', type: 'Worker', region: 'us-east-1', osVersion: 'Ubuntu 20.04 LTS', category: 'Critical', networkExposure: 'Internal', cloudName: 'AWS', resourceId: 'i-8h7g6f5e4d3c2b1a0', dns: 'worker-us.example.com', businessUnit: 'Data Science', teamName: 'Data ETL', owner: 'Diana Prince', lastSeenHostname: 'worker-01' },
  { id: 'vm-qa-01', name: 'QA-Env-1', ipAddress: '192.168.1.14', status: 'Maintenance', type: 'Application', region: 'ap-southeast-1', osVersion: 'AlmaLinux 8', category: 'Low', networkExposure: 'Internal', cloudName: 'On-Prem', resourceId: 'On-Prem', dns: 'qa-env1.local', businessUnit: 'QA', teamName: 'QA Infra', owner: 'Eve Adams', lastSeenHostname: 'qa-env-host' },
  { id: 'vm-stg-05', name: 'Staging-API', ipAddress: '192.168.1.15', status: 'Running', type: 'API Gateway', region: 'eu-west-1', osVersion: 'Debian 11', category: 'High', networkExposure: 'External', cloudName: 'Azure', resourceId: 'azure-api-stg-abc', dns: 'stg-api.example.org', businessUnit: 'Product Dev', teamName: 'API Team', owner: 'Frank White', lastSeenHostname: 'stg-api-gw' },
  { id: 'vm-dr-01', name: 'DR-Backup', ipAddress: '192.168.1.16', status: 'Stopped', type: 'Backup', region: 'us-east-1', osVersion: 'Ubuntu 22.04 LTS', category: 'Critical', networkExposure: 'Internal', cloudName: 'AWS', resourceId: 'i-00112233445566778', dns: 'dr-backup.example.com', businessUnit: 'IT Infra', teamName: 'DR Team', owner: 'Grace Hopper', lastSeenHostname: 'dr-host-01' },
  { id: 'vm-prod-11', name: 'Web-Prod-Backup', ipAddress: '192.168.1.17', status: 'Running', type: 'Web Server', region: 'us-east-1', osVersion: 'Ubuntu 22.04 LTS', category: 'High', networkExposure: 'Internal', cloudName: 'AWS', resourceId: 'i-99887766554433221', dns: 'web-prod-backup.example.com', businessUnit: 'E-commerce', teamName: 'Web Ops', owner: 'Alice Smith', lastSeenHostname: 'ip-192-168-1-17' },
  { id: 'vm-dev-13', name: 'Legacy-App', ipAddress: '192.168.1.18', status: 'Stopped', type: 'Application', region: 'us-west-2', osVersion: 'CentOS 7', category: 'Medium', networkExposure: 'Internal', cloudName: 'On-Prem', resourceId: 'On-Prem', dns: 'legacyapp.corp.local', businessUnit: 'Operations', teamName: 'Legacy Support', owner: 'Mike Ross', lastSeenHostname: 'legacy-server' },
  { id: 'vm-test-102', name: 'Perf-Test-VM', ipAddress: '192.168.1.19', status: 'Running', type: 'Testing', region: 'eu-central-1', osVersion: 'Windows Server 2019', category: 'Low', networkExposure: 'Internal', cloudName: 'GCP', resourceId: 'gcp-perf-test-def', dns: 'perftest.gcp.net', businessUnit: 'QA', teamName: 'Perf Test', owner: 'Rachel Zane', lastSeenHostname: 'perf-vm-01' },
  { id: 'vm-prod-012', name: 'Monitoring-Srv', ipAddress: '192.168.1.20', status: 'Running', type: 'Monitoring', region: 'us-east-1', osVersion: 'Ubuntu 20.04 LTS', category: 'Critical', networkExposure: 'Internal', cloudName: 'AWS', resourceId: 'i-abcdef1234567890e', dns: 'monitor.example.com', businessUnit: 'IT Infra', teamName: 'Monitoring', owner: 'Harvey Specter', lastSeenHostname: 'monitor-server' },
  { id: 'vm-qa-011', name: 'DevOps-Tool', ipAddress: '192.168.1.21', status: 'Maintenance', type: 'Tooling', region: 'ap-southeast-1', osVersion: 'AlmaLinux 8', category: 'Medium', networkExposure: 'Internal', cloudName: 'Azure', resourceId: 'azure-devops-tool', dns: 'devops-tool.internal.net', businessUnit: 'DevOps', teamName: 'Platform Team', owner: 'Donna Paulsen', lastSeenHostname: 'devops-host' },
  { id: 'vm-stg-015', name: 'LoadBalancer-Ext', ipAddress: '192.168.1.22', status: 'Running', type: 'Load Balancer', region: 'eu-west-1', osVersion: 'Debian 11', category: 'Critical', networkExposure: 'External', cloudName: 'AWS', resourceId: 'elb-1234567890', dns: 'lb.example.org', businessUnit: 'Product Dev', teamName: 'Network Ops', owner: 'Louis Litt', lastSeenHostname: 'aws-lb-ext' },
  { id: 'vm-dr-011', name: 'Dev-Sandbox', ipAddress: '192.168.1.23', status: 'Stopped', type: 'Development', region: 'us-east-1', osVersion: 'Ubuntu 22.04 LTS', category: 'Low', networkExposure: 'Internal', cloudName: 'On-Prem', resourceId: 'On-Prem', dns: 'devsandbox.local', businessUnit: 'Development', teamName: 'Dev Team B', owner: 'Jessica Pearson', lastSeenHostname: 'sandbox-01' },
];

const initialInstalledSoftware: InstalledSoftware[] = [
  { id: 'sw-001', endpointId: 'vm-prod-01', library: 'Apache HTTP Server', version: '2.4.56', installDate: '2023-01-15' },
  { id: 'sw-002', endpointId: 'vm-dev-03', library: 'MySQL', version: '8.0.32', installDate: '2022-11-01' },
  { id: 'sw-003', endpointId: 'vm-test-02', library: 'Node.js', version: '18.16.0', installDate: '2023-03-20' },
  { id: 'sw-004', endpointId: 'vm-prod-02', library: 'Kafka', version: '3.4.0', installDate: '2023-02-10' },
  { id: 'sw-005', endpointId: 'vm-qa-01', library: 'Docker', version: '24.0.5', installDate: '2023-04-01' },
  { id: 'sw-006', endpointId: 'vm-prod-01', library: 'nginx', version: '1.24.0', installDate: '2023-06-01' },
  { id: 'sw-007', endpointId: 'vm-dev-13', library: 'PostgreSQL', version: '15.2', installDate: '2023-01-25' },
  { id: 'sw-008', endpointId: 'vm-stg-05', library: 'Kubernetes', version: '1.27.3', installDate: '2023-05-15' },
  { id: 'sw-009', endpointId: 'vm-prod-012', library: 'Python', version: '3.9.16', installDate: '2022-10-05' },
  { id: 'sw-010', endpointId: 'vm-dr-011', library: 'Veeam Backup & Replication', version: '12.0', installDate: '2023-03-01' },
  { id: 'sw-011', endpointId: 'vm-prod-11', library: 'Apache HTTP Server', version: '2.4.56', installDate: '2023-01-15' },
  { id: 'sw-012', endpointId: 'vm-dev-03', library: 'Redis', version: '7.0.11', installDate: '2023-04-10' },
  { id: 'sw-013', endpointId: 'vm-prod-01', library: 'PHP', version: '8.2.7', installDate: '2023-06-15' },
  { id: 'sw-014', endpointId: 'vm-prod-02', library: 'Prometheus', version: '2.45.0', installDate: '2023-07-01' },
  { id: 'sw-015', endpointId: 'vm-prod-01', library: 'Apache HTTP Server', version: '2.5.0', installDate: '2023-08-01' },
  { id: 'sw-016', endpointId: 'vm-dev-03', library: 'MySQL', version: '5.7.40', installDate: '2022-09-01' },
];


const endpointColumns: Column[] = [
  { id: 'id', label: 'ID', filterable: true, sortable: true },
  { id: 'name', label: 'Name', filterable: true, sortable: true },
  { id: 'ipAddress', label: 'IP Address', filterable: true, sortable: true },
  { id: 'status', label: 'Status', filterable: true, sortable: true },
  { id: 'type', label: 'Type', filterable: true, sortable: true },
  { id: 'region', label: 'Region', filterable: true, sortable: true },
  { id: 'osVersion', label: 'OS Version', filterable: true, sortable: true },
  { id: 'category', label: 'Category', filterable: true, sortable: true },
  { id: 'networkExposure', label: 'Network Exposure', filterable: true, sortable: true },
  { id: 'cloudName', label: 'Cloud Provider', filterable: true, sortable: true }, // New
  { id: 'resourceId', label: 'Resource ID', filterable: true, sortable: true }, // New
  { id: 'dns', label: 'DNS Name', filterable: true, sortable: true }, // New
  { id: 'businessUnit', label: 'Business Unit', filterable: true, sortable: true }, // New
  { id: 'teamName', label: 'Team Name', filterable: true, sortable: true }, // New
  { id: 'owner', label: 'Owner', filterable: true, sortable: true }, // New
  { id: 'lastSeenHostname', label: 'Last Hostname', filterable: true, sortable: true }, // New
];

const groupedSoftwareParentColumns: Column[] = [
  { id: 'library', label: 'Software/Package', filterable: true, sortable: true },
  { id: 'summaryVersion', label: 'Version', filterable: true, sortable: true },
  { id: 'totalEndpoints', label: 'Endpoints with Software', filterable: false, sortable: true },
];

const groupedSoftwareChildColumns: Column[] = [
  { id: 'endpointId', label: 'Endpoint ID', filterable: true, sortable: true, isChildColumn: true },
  { id: 'endpointName', label: 'Endpoint Name', filterable: true, sortable: true, isChildColumn: true },
  { id: 'endpointIp', label: 'IP Address', filterable: true, sortable: true, isChildColumn: true },
  { id: 'version', label: 'Version', filterable: true, sortable: true, isChildColumn: true },
  { id: 'installDate', label: 'Install Date', filterable: true, sortable: true, isChildColumn: true },
  { id: 'cloudName', label: 'Cloud Provider', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'resourceId', label: 'Resource ID', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'dns', label: 'DNS Name', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'businessUnit', label: 'Business Unit', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'teamName', label: 'Team Name', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'owner', label: 'Owner', filterable: true, sortable: true, isChildColumn: true }, // New
  { id: 'lastSeenHostname', label: 'Last Hostname', filterable: true, sortable: true, isChildColumn: true }, // New
  // --- FIX 1: Add category and networkExposure to child columns ---
  { id: 'category', label: 'Category', filterable: true, sortable: true, isChildColumn: true },
  { id: 'networkExposure', label: 'Network Exposure', filterable: true, sortable: true, isChildColumn: true },
];


const EndpointPage = () => {
  const [endpoints] = useState<Endpoint[]>(initialEndpoints);
  const [installedSoftware] = useState<InstalledSoftware[]>(initialInstalledSoftware);

  const [currentView, setCurrentView] = useState<'endpoint' | 'software-grouped'>('endpoint');
  const [expandedLibraries, setExpandedLibraries] = useState<Set<string>>(new Set());

  const [filters, setFilters] = useState<{ [key: string]: string }>({});

  const endpointMap = useMemo(() => {
    return new Map(endpoints.map(ep => [ep.id, ep]));
  }, [endpoints]);


  const allColumnsForDropdown = useMemo(() => {
    const endpointColIds = endpointColumns.map(c => c.id);
    const parentSoftwareColIds = groupedSoftwareParentColumns.map(c => c.id);
    const childSoftwareColIds = groupedSoftwareChildColumns.map(c => c.id);
    return Array.from(new Set([...endpointColIds, ...parentSoftwareColIds, ...childSoftwareColIds]));
  }, []);

  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(() => {
    const initialCols = currentView === 'endpoint' ? endpointColumns : groupedSoftwareParentColumns;
    return new Set(initialCols.map(col => col.id));
  });

  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);

  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const newDefaultVisibleColumns = currentView === 'endpoint' ? endpointColumns.map(c => c.id) : groupedSoftwareParentColumns.map(c => c.id);
    setVisibleColumnIds(new Set(newDefaultVisibleColumns));
    setFilters({});
    setSortConfig({ key: null, direction: 'asc' });
    setCurrentPage(1);
    setExpandedLibraries(new Set());
  }, [currentView]);

  const compareVersions = useCallback((v1: string, v2: string): number => {
    const parse = (version: string) => version.split('.').map(Number);
    const parts1 = parse(v1);
    const parts2 = parse(v2);

    for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
      const p1 = parts1[i] || 0;
      const p2 = parts2[i] || 0;
      if (p1 > p2) return 1;
      if (p1 < p2) return -1;
    }
    return 0;
  }, []);

  // Main data processing (filters and sorts for display)
  const processedData = useMemo(() => {
    if (currentView === 'endpoint') {
      let currentEndpoints = [...endpoints];

      currentEndpoints = currentEndpoints.filter(endpoint => {
        return endpointColumns.every(col => {
          if (!col.filterable || !filters[col.id]) {
            return true;
          }

          const filterValue = filters[col.id].toLowerCase().trim();
          let cellValue = String(endpoint[col.id as keyof Endpoint] || '').toLowerCase();

          // Version comparison for osVersion
          if (col.id === 'osVersion' && (filterValue.startsWith('>') || filterValue.startsWith('<'))) {
            const operator = filterValue[0];
            const targetVersion = filterValue.substring(1).trim();
            if (targetVersion === '') return true;

            const osVersionMatch = cellValue.match(/(\d+(\.\d+)*)/);
            const actualOsVersion = osVersionMatch ? osVersionMatch[1] : '';

            if (actualOsVersion === '') return false;

            const comparisonResult = compareVersions(actualOsVersion, targetVersion);
            if (operator === '>') return comparisonResult > 0;
            if (operator === '<') return comparisonResult < 0;
            return false;
          }
          // Default string inclusion check for other filters or when no operator
          return cellValue.includes(filterValue);
        });
      });

      if (sortConfig.key !== null) {
        currentEndpoints.sort((a, b) => {
          const aValue = String(a[sortConfig.key as keyof Endpoint] || '');
          const bValue = String(b[sortConfig.key as keyof Endpoint] || '');

          if (sortConfig.key === 'osVersion') {
            const osVersionMatchA = aValue.match(/(\d+(\.\d+)*)/);
            const actualOsVersionA = osVersionMatchA ? osVersionMatchA[1] : '';
            const osVersionMatchB = bValue.match(/(\d+(\.\d+)*)/);
            const actualOsVersionB = osVersionMatchB ? osVersionMatchB[1] : '';

            const comparisonResult = compareVersions(actualOsVersionA, actualOsVersionB);
            return sortConfig.direction === 'asc' ? comparisonResult : -comparisonResult;
          }
          // Default string comparison for other columns
          if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
          }
          return 0;
        });
      }
      return currentEndpoints;
    } else { // 'software-grouped' view
      const grouped: { [key: string]: GroupedSoftware } = {};

      installedSoftware.forEach(sw => {
        if (!grouped[sw.library]) {
          grouped[sw.library] = {
            library: sw.library,
            totalEndpoints: 0,
            summaryVersion: '',
            endpoints: [],
          };
        }

        const endpoint = endpointMap.get(sw.endpointId);
        grouped[sw.library].endpoints.push({
          installId: sw.id,
          endpointId: sw.endpointId,
          endpointName: endpoint?.name || 'Unknown',
          endpointIp: endpoint?.ipAddress || 'Unknown',
          version: sw.version,
          installDate: sw.installDate,
          // Assign new endpoint properties to child details
          cloudName: endpoint?.cloudName || 'On-Prem', // Default to On-Prem if not found
          resourceId: endpoint?.resourceId || 'On-Prem', // Default to On-Prem if not found
          dns: endpoint?.dns || 'N/A',
          businessUnit: endpoint?.businessUnit || 'N/A',
          teamName: endpoint?.teamName || 'N/A',
          owner: endpoint?.owner || 'N/A',
          lastSeenHostname: endpoint?.lastSeenHostname || 'N/A',
          // --- FIX 1: Add category and networkExposure here ---
          category: endpoint?.category,
          networkExposure: endpoint?.networkExposure,
        });
      });

      let groupedArray = Object.values(grouped).map(group => {
        const uniqueEndpoints = new Set<string>();
        const uniqueVersions = new Set<string>();
        let highestVersion = '';

        group.endpoints.forEach(detail => {
          uniqueEndpoints.add(detail.endpointId);
          uniqueVersions.add(detail.version);
          if (highestVersion === '' || compareVersions(detail.version, highestVersion) > 0) {
            highestVersion = detail.version;
          }
        });

        return {
          ...group,
          totalEndpoints: uniqueEndpoints.size,
          summaryVersion: uniqueVersions.size > 1 ? 'Multiple Versions' : (highestVersion || 'N/A'),
        };
      });

      // Apply filters to PARENT rows for grouped view
      groupedArray = groupedArray.filter(item => {
        return groupedSoftwareParentColumns.every(col => {
          if (!col.filterable || !filters[col.id]) {
            return true;
          }

          const filterValue = filters[col.id].toLowerCase().trim();
          let cellValue: string;

          if (col.id === 'library') {
            cellValue = item.library.toLowerCase();
            return cellValue.includes(filterValue);
          } else if (col.id === 'summaryVersion') {
            const libraryInstallations = initialInstalledSoftware.filter(s => s.library === item.library);
            const uniqueVersions = new Set<string>();
            let highestVersionForLibrary = '';
            libraryInstallations.forEach(li => {
              uniqueVersions.add(li.version);
              if (highestVersionForLibrary === '' || compareVersions(li.version, highestVersionForLibrary) > 0) {
                highestVersionForLibrary = li.version;
              }
            });
            cellValue = uniqueVersions.size > 1 ? 'multiple versions' : (highestVersionForLibrary || 'n/a').toLowerCase();

            if (filterValue.startsWith('>') || filterValue.startsWith('<')) {
              if (cellValue === 'multiple versions') return false;
              const operator = filterValue[0];
              const targetVersion = filterValue.substring(1).trim();
              if (targetVersion === '') return true;
              const comparisonResult = compareVersions(cellValue, targetVersion);
              if (operator === '>') return comparisonResult > 0;
              if (operator === '<') return comparisonResult < 0;
              return false;
            }
            return cellValue.includes(filterValue);
          }
          return true;
        });
      });

      // Apply sorting to PARENT rows for grouped view
      if (sortConfig.key !== null) {
        groupedArray.sort((a, b) => {
          const aValue = String(a[sortConfig.key as keyof typeof a] || '');
          const bValue = String(b[sortConfig.key as keyof typeof b] || '');

          if (sortConfig.key === 'summaryVersion') {
            const isMultipleA = a.summaryVersion === 'Multiple Versions';
            const isMultipleB = b.summaryVersion === 'Multiple Versions';

            if (isMultipleA && isMultipleB) return 0;
            if (isMultipleA) return sortConfig.direction === 'asc' ? 1 : -1;
            if (isMultipleB) return sortConfig.direction === 'asc' ? -1 : 1;

            const comparisonResult = compareVersions(a.summaryVersion, b.summaryVersion);
            return sortConfig.direction === 'asc' ? comparisonResult : -comparisonResult;
          }
          if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
          }
          return 0;
        });
      }

      return groupedArray;
    }
  }, [currentView, endpoints, installedSoftware, filters, sortConfig, endpointMap, compareVersions]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return processedData.slice(startIndex, endIndex);
  }, [processedData, currentPage, itemsPerPage]);

  // Determine which columns are currently visible in the header based on the view
  const visibleParentColumns = useMemo(() => {
    const currentViewColumns = currentView === 'endpoint' ? endpointColumns : groupedSoftwareParentColumns;
    return currentViewColumns.filter(col => visibleColumnIds.has(col.id));
  }, [visibleColumnIds, currentView]);

  type FlattenedSoftwareDetail = InstalledSoftware & Omit<Endpoint, 'id' | 'name' | 'ipAddress' | 'status' | 'type' | 'region'> & {
    endpointName: string;
    endpointIp: string;
  };
  // CSV Export Data Preparation (respects all filters)
  const exportData = useMemo(() => {
    if (currentView === 'endpoint') {
      return {
        data: processedData as Endpoint[], // processedData is already filtered/sorted endpoints
        columns: endpointColumns, // Export all defined endpoint columns
        filename: 'endpoint_inventory.csv',
      };
    } else { // 'software-grouped' view
      type FlattenedSoftwareDetail = InstalledSoftware & Omit<Endpoint, 'id' | 'name' | 'ipAddress' | 'status' | 'type' | 'region'> & {
        endpointName: string;
        endpointIp: string;
      };
      

      let allChildDetails: Array<FlattenedSoftwareDetail> = [];

      // Flatten all installed software details, joining with endpoint info
      initialInstalledSoftware.forEach(sw => {
        const endpoint = endpointMap.get(sw.endpointId);
        allChildDetails.push({
          ...sw,
          endpointName: endpoint?.name || 'Unknown',
          endpointIp: endpoint?.ipAddress || 'Unknown',
          // New endpoint properties
          osVersion: endpoint?.osVersion,
          category: endpoint?.category ?? 'Non-Critical',
          networkExposure: endpoint?.networkExposure ?? 'Internal',
          cloudName: endpoint?.cloudName || 'On-Prem',
          resourceId: endpoint?.resourceId || 'On-Prem',
          dns: endpoint?.dns || 'N/A',
          businessUnit: endpoint?.businessUnit || 'N/A',
          teamName: endpoint?.teamName || 'N/A',
          owner: endpoint?.owner || 'N/A',
          lastSeenHostname: endpoint?.lastSeenHostname || 'N/A',
        });
      });

      // Apply ALL relevant filters to this flattened list
      allChildDetails = allChildDetails.filter(detail => {
        // Filter based on parent column filters (e.g., library, summaryVersion)
        const parentFiltersApply = groupedSoftwareParentColumns.every(parentCol => {
          if (!parentCol.filterable || !filters[parentCol.id]) return true;

          const filterValue = filters[parentCol.id].toLowerCase().trim();
          let cellValue: string;

          if (parentCol.id === 'library') {
            cellValue = detail.library.toLowerCase();
            return cellValue.includes(filterValue);
          } else if (parentCol.id === 'summaryVersion') {
            const libraryInstallations = initialInstalledSoftware.filter(s => s.library === detail.library);
            const uniqueVersions = new Set<string>();
            let highestVersionForLibrary = '';
            libraryInstallations.forEach(li => {
              uniqueVersions.add(li.version);
              if (highestVersionForLibrary === '' || compareVersions(li.version, highestVersionForLibrary) > 0) {
                highestVersionForLibrary = li.version;
              }
            });
            cellValue = uniqueVersions.size > 1 ? 'multiple versions' : (highestVersionForLibrary || 'n/a').toLowerCase();

            if (filterValue.startsWith('>') || filterValue.startsWith('<')) {
              if (cellValue === 'multiple versions') return false;
              const operator = filterValue[0];
              const targetVersion = filterValue.substring(1).trim();
              if (targetVersion === '') return true;
              const comparisonResult = compareVersions(cellValue, targetVersion);
              if (operator === '>') return comparisonResult > 0;
              if (operator === '<') return comparisonResult < 0;
              return false;
            }
            return cellValue.includes(filterValue);
          }
          return true;
        });

        // Also check filters that apply to child columns (version, endpointId, new endpoint details etc.)
        const childFiltersApply = groupedSoftwareChildColumns.every(childCol => {
          if (!childCol.filterable || !filters[childCol.id]) return true;

          const filterValue = filters[childCol.id].toLowerCase().trim();
          // Type assertion to access properties safely on the detail object
          const detailValue = String((detail as any)[childCol.id] || '').toLowerCase();

          if (childCol.id === 'version' || childCol.id === 'osVersion') { // Apply version comparison to both software version and OS version
            if (filterValue.startsWith('>') || filterValue.startsWith('<')) {
              const operator = filterValue[0];
              const targetVersion = filterValue.substring(1).trim();
              if (targetVersion === '') return true;
              const comparisonResult = compareVersions(detailValue, targetVersion);
              if (operator === '>') return comparisonResult > 0;
              if (operator === '<') return comparisonResult < 0;
              return false;
            }
          }
          return detailValue.includes(filterValue);
        });

        return parentFiltersApply && childFiltersApply;
      });

      // Apply sorting to this flattened list (using the global sort config)
      if (sortConfig.key !== null) {
        allChildDetails.sort((a, b) => {
          const sortCol = [...groupedSoftwareParentColumns, ...groupedSoftwareChildColumns].find(c => c.id === sortConfig.key);
          if (!sortCol) return 0;

          if (sortConfig.key === 'library') {
            const compare = a.library.localeCompare(b.library);
            return sortConfig.direction === 'asc' ? compare : -compare;
          }

          // Access value dynamically with non-null assertion
          const aValue = String((a as any)[sortConfig.key!] || ''); // --- FIX 2: Added '!' for non-null assertion
          const bValue = String((b as any)[sortConfig.key!] || ''); // --- FIX 2: Added '!' for non-null assertion


          if (sortConfig.key === 'version' || sortConfig.key === 'osVersion') {
            const comparisonResult = compareVersions(aValue, bValue);
            return sortConfig.direction === 'asc' ? comparisonResult : -comparisonResult;
          }
          if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
          }
          return 0;
        });
      }

      return {
        data: allChildDetails,
        columns: groupedSoftwareChildColumns, // Export child columns for flattened software inventory
        filename: 'software_inventory.csv',
      };
    }
  }, [currentView, processedData, initialInstalledSoftware, endpointMap, filters, sortConfig, compareVersions]);

  // CSV Download Handler
  const downloadCsv = useCallback(() => {
    const { data, columns, filename } = exportData;

    const escapeCsvValue = (value: string | number | undefined | null): string => {
      if (value === undefined || value === null) return '';
      const strValue = String(value);
      if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
        return `"${strValue.replace(/"/g, '""')}"`;
      }
      return strValue;
    };

    const header = columns.map(col => escapeCsvValue(col.label)).join(',');
    const rows = data.map(row => {
      return columns.map(col => {
        let value: any = null;
        // The 'row' type in exportData.data is already unified (Endpoint or FlattenedSoftwareDetail)
        value = (row as any)[col.id]; // Use 'any' here for flexibility across row types for export

        // Special handling for badge values (Category, Status, Network Exposure)
        if (col.id === 'status' && currentView === 'endpoint') {
          value = (row as Endpoint).status; // Export plain status string
        } else if (col.id === 'category' && currentView === 'endpoint') {
          value = (row as Endpoint).category; // Export plain category string
        } else if (col.id === 'networkExposure' && currentView === 'endpoint') {
          value = (row as Endpoint).networkExposure; // Export plain exposure string
        } else if (col.id === 'version' && currentView === 'software-grouped') { // Removed (row as any).isChildDetail as FlattenedSoftwareDetail is already the type
          value = (row as FlattenedSoftwareDetail).version; // For software versions
        } else if (col.id === 'osVersion' && currentView === 'software-grouped') { // Removed (row as any).isChildDetail
          value = (row as FlattenedSoftwareDetail).osVersion; // For OS versions in child details
        } else if (col.id === 'category' && currentView === 'software-grouped') { // Added specific handling for category in software view
          value = (row as FlattenedSoftwareDetail).category;
        } else if (col.id === 'networkExposure' && currentView === 'software-grouped') { // Added specific handling for networkExposure in software view
          value = (row as FlattenedSoftwareDetail).networkExposure;
        }
        // No explicit handling for 'summaryVersion' as it's a string anyway

        return escapeCsvValue(value);
      }).join(',');
    });

    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [exportData, currentView]);


  const handleColumnToggle = useCallback((columnId: string) => {
    setVisibleColumnIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(columnId)) {
        newSet.delete(columnId);
      } else {
        newSet.add(columnId);
      }
      return newSet;
    });
  }, []);

  const handleFilterChange = useCallback((columnId: string, value: string) => {
    setFilters(prev => ({ ...prev, [columnId]: value }));
    setCurrentPage(1);
  }, []);

  const handleSort = useCallback((key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const handlePageChange = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
  }, []);

  const handleItemsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  }, []);

  const handleViewToggle = useCallback(() => {
    setCurrentView(prev => (prev === 'endpoint' ? 'software-grouped' : 'endpoint'));
  }, []);

  const handleLibraryToggle = useCallback((libraryName: string) => {
    setExpandedLibraries(prev => {
      const newSet = new Set(prev);
      if (newSet.has(libraryName)) {
        newSet.delete(libraryName);
      } else {
        newSet.add(libraryName);
      }
      return newSet;
    });
  }, []);


  const getEndpointStatusClasses = (status: Endpoint['status']) => {
    switch (status) {
      case 'Running': return 'bg-green-500 text-green-900';
      case 'Stopped': return 'bg-red-500 text-red-900';
      case 'Maintenance': return 'bg-yellow-500 text-yellow-900';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  const getCategoryClasses = (category: Endpoint['category']) => {
    switch (category) {
      case 'Critical': return 'bg-red-600 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Medium': return 'bg-yellow-400 text-gray-900';
      case 'Low': return 'bg-blue-400 text-white';
      case 'Non-Critical': return 'bg-gray-500 text-white'; // Adjusted for clear distinction
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  const getNetworkExposureClasses = (exposure: Endpoint['networkExposure']) => {
    switch (exposure) {
      case 'Internal': return 'bg-blue-600 text-white';
      case 'External': return 'bg-red-700 text-white';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 bg-gray-900 min-h-screen text-white font-sans">
      <h1 className="text-3xl sm:text-4xl font-bold text-teal-400 mb-6 text-center">
        {currentView === 'endpoint' ? 'Endpoint Inventory' : 'Software Inventory by Package'}
      </h1>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 md:space-x-4">
        {/* View Toggle Button */}
        <div className="w-full md:w-auto">
          <button
            onClick={handleViewToggle}
            className="w-full justify-center px-6 py-2 bg-purple-600 rounded-lg hover:bg-purple-700 transition duration-300 ease-in-out flex items-center space-x-2 text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-75"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              {currentView === 'endpoint' ? (
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm1.475 2.5a.75.75 0 00-1.075 1.05l2.25 2.25a.75.75 0 001.075 0l4.5-4.5a.75.75 0 00-1.075-1.05L7.75 9.225l-1.5-1.5-.725-.725z" clipRule="evenodd" />
              )}
            </svg>
            <span>{currentView === 'endpoint' ? 'Show Software Inventory' : 'Show Endpoints List'}</span>
          </button>
        </div>

        {/* CSV Download Button */}
        <div className="w-full md:w-auto">
          <button
            onClick={downloadCsv}
            className="w-full justify-center px-6 py-2 bg-green-600 rounded-lg hover:bg-green-700 transition duration-300 ease-in-out flex items-center space-x-2 text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            <span>Download CSV</span>
          </button>
        </div>

        {/* Column Visibility Dropdown */}
        <div className="relative w-full md:w-auto">
          <button
            onClick={() => setIsColumnDropdownOpen(!isColumnDropdownOpen)}
            className="w-full justify-center px-4 py-2 bg-teal-600 rounded-lg hover:bg-teal-700 transition duration-300 ease-in-out flex items-center space-x-2 text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-75">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            <span>View Columns</span>
          </button>
          {isColumnDropdownOpen && (
            <div className="absolute left-0 right-0 md:left-auto mt-2 w-full md:w-48 bg-gray-700 rounded-lg shadow-xl py-2 z-30 text-left animate-fade-in-down">
              {(currentView === 'endpoint' ? endpointColumns : groupedSoftwareParentColumns).map(col => (
                <label key={col.id} className="flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-600 cursor-pointer transition duration-150 ease-in-out">
                  <input
                    type="checkbox"
                    checked={visibleColumnIds.has(col.id)}
                    onChange={() => handleColumnToggle(col.id)}
                    className="form-checkbox h-4 w-4 text-teal-600 bg-gray-900 border-gray-500 rounded focus:ring-teal-500"
                  />
                  <span className="ml-3">{col.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Items per page selector */}
        <div className="flex items-center space-x-3 w-full md:w-auto justify-center md:justify-end">
          <label htmlFor="itemsPerPage" className="text-gray-300 text-sm font-medium">Items per page:</label>
          <select
            id="itemsPerPage"
            value={itemsPerPage}
            onChange={handleItemsPerPageChange}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-teal-500 focus:border-teal-500 p-1.5 pl-3 pr-8 appearance-none custom-select shadow-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto bg-gray-800 bg-opacity-70 rounded-xl shadow-2xl border border-gray-700 p-4">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-700 bg-opacity-80">
            <tr>
              {visibleParentColumns.map(col => (
                <th
                  key={col.id}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider sticky top-0 bg-gray-700 bg-opacity-80 z-10"
                >
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="truncate">{col.label}</span>
                      {col.sortable && (
                        <button onClick={() => handleSort(col.id)} className="ml-2 p-1 rounded-full hover:bg-gray-600 transition duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500">
                          {sortConfig.key === col.id ? (
                            sortConfig.direction === 'asc' ? (
                              <svg className="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                            ) : (
                              <svg className="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            )
                          ) : (
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>
                          )}
                        </button>
                      )}
                    </div>
                    {col.filterable && (
                      <input
                        type="text"
                        placeholder={`Filter ${col.label}...`}
                        value={filters[col.id] || ''}
                        onChange={(e) => handleFilterChange(col.id, e.target.value)}
                        className="mt-2 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm p-2 placeholder-gray-400 focus:bg-gray-900 transition duration-200"
                      />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {paginatedData.length > 0 ? (
              paginatedData.map((item, index) => (
                <React.Fragment key={currentView === 'endpoint' ? (item as Endpoint).id : (item as GroupedSoftware).library}>
                  {currentView === 'endpoint' ? (
                    <tr className="hover:bg-gray-700 transition duration-150 ease-in-out">
                      {visibleParentColumns.map(col => (
                        <td key={`${(item as Endpoint).id}-${col.id}`} className="px-6 py-4 whitespace-nowrap text-sm">
                          {col.id === 'status' ? (
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getEndpointStatusClasses((item as Endpoint).status)}`}>
                              {(item as Endpoint).status}
                            </span>
                          ) : col.id === 'category' ? (
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getCategoryClasses((item as Endpoint).category)}`}>
                              {(item as Endpoint).category}
                            </span>
                          ) : col.id === 'networkExposure' ? (
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getNetworkExposureClasses((item as Endpoint).networkExposure)}`}>
                              {(item as Endpoint).networkExposure}
                            </span>
                          ) : (
                            <span className="text-gray-200">{String((item as Endpoint)[col.id as keyof Endpoint] || 'N/A')}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ) : (
                    <>
                      <tr
                        className="bg-gray-700 hover:bg-gray-600 transition duration-150 ease-in-out cursor-pointer"
                        onClick={() => handleLibraryToggle((item as GroupedSoftware).library)}
                      >
                        <td colSpan={visibleParentColumns.length} className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-teal-300">
                          <div className="flex items-center">
                            <button className="mr-2 p-1 rounded-full hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500">
                              {expandedLibraries.has((item as GroupedSoftware).library) ? (
                                <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                              ) : (
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                              )}
                            </button>
                            <span className="text-white text-base">{ (item as GroupedSoftware).library }</span>
                            <span className="ml-4 text-gray-400 text-sm">
                              ({(item as GroupedSoftware).totalEndpoints} Endpoints)
                            </span>
                          </div>
                        </td>
                      </tr>
                      {expandedLibraries.has((item as GroupedSoftware).library) && (
                        <>
                            <tr className="bg-gray-750">
                                {groupedSoftwareChildColumns.map(childCol => (
                                    <th
                                        key={`child-header-${childCol.id}`}
                                        scope="col"
                                        className={`px-6 py-2 text-left text-xxs font-medium text-gray-400 uppercase tracking-wider ${childCol.id === 'endpointId' ? 'pl-12' : ''}`}
                                    >
                                        <div className="flex flex-col">
                                            <div className="flex items-center justify-between">
                                                <span className="truncate">{childCol.label}</span>
                                                {childCol.sortable && (
                                                    <button onClick={() => handleSort(childCol.id)} className="ml-1 p-0.5 rounded-full hover:bg-gray-600">
                                                        {sortConfig.key === childCol.id ? (
                                                            sortConfig.direction === 'asc' ? (
                                                                <svg className="w-3 h-3 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                                                            ) : (
                                                                <svg className="w-3 h-3 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                            )
                                                        ) : (
                                                            <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {childCol.filterable && (
                                                <input
                                                    type="text"
                                                    placeholder={`Filter ${childCol.label}...`}
                                                    value={filters[childCol.id] || ''}
                                                    onChange={(e) => handleFilterChange(childCol.id, e.target.value)}
                                                    className="mt-1 block w-full rounded-md bg-gray-600 border-gray-500 text-white shadow-sm focus:border-teal-500 focus:ring-teal-500 text-xs p-1 placeholder-gray-400 focus:bg-gray-900 transition duration-200"
                                                />
                                            )}
                                        </div>
                                    </th>
                                ))}
                                {Array.from({ length: visibleParentColumns.length - groupedSoftwareChildColumns.length }).map((_, i) => (
                                    <th key={`empty-child-header-${i}`} className="px-6 py-2"></th>
                                ))}
                            </tr>
                            {
                              ((item as GroupedSoftware).endpoints)
                                .filter(detail => {
                                    return groupedSoftwareChildColumns.every(childCol => {
                                        if (!childCol.filterable || !filters[childCol.id]) {
                                            return true;
                                        }

                                        const filterValue = filters[childCol.id].toLowerCase().trim();
                                        // Type assertion needed for detail property access
                                        const detailValue = String((detail as any)[childCol.id] || '').toLowerCase();

                                        if (childCol.id === 'version' || childCol.id === 'osVersion') {
                                            if (filterValue.startsWith('>') || filterValue.startsWith('<')) {
                                                const operator = filterValue[0];
                                                const targetVersion = filterValue.substring(1).trim();
                                                if (targetVersion === '') return true;
                                                const comparisonResult = compareVersions(detailValue, targetVersion);
                                                if (operator === '>') return comparisonResult > 0;
                                                if (operator === '<') return comparisonResult < 0;
                                                return false;
                                            }
                                        }
                                        return detailValue.includes(filterValue);
                                    });
                                })
                                .sort((a, b) => {
                                    if (sortConfig.key !== null && groupedSoftwareChildColumns.some(col => col.id === sortConfig.key && col.isChildColumn)) {
                                        // Type assertion for a and b to access properties dynamically
                                        const aValue = String((a as any)[sortConfig.key!] || ''); // --- FIX 2: Added '!' for non-null assertion
                                        const bValue = String((b as any)[sortConfig.key!] || ''); // --- FIX 2: Added '!' for non-null assertion

                                        if (sortConfig.key === 'version' || sortConfig.key === 'osVersion') {
                                            const comparisonResult = compareVersions(aValue, bValue);
                                            return sortConfig.direction === 'asc' ? comparisonResult : -comparisonResult;
                                        }
                                        if (aValue < bValue) {
                                            return sortConfig.direction === 'asc' ? -1 : 1;
                                        }
                                        if (aValue > bValue) {
                                            return sortConfig.direction === 'asc' ? 1 : -1;
                                        }
                                        return 0;
                                    }
                                    return 0;
                                })
                                .map((detail, detailIdx) => (
                                    <tr key={`${detail.installId}-${detailIdx}`} className="bg-gray-800 hover:bg-gray-700 transition duration-100 ease-in-out text-gray-300">
                                        {groupedSoftwareChildColumns.map(childCol => (
                                            <td key={`${detail.installId}-${childCol.id}`} className={`px-6 py-3 whitespace-nowrap text-sm ${childCol.id === 'endpointId' ? 'pl-12' : ''}`}>
                                                {childCol.id === 'endpointId' ? (
                                                    <span className="inline-flex items-center">
                                                        <span className="w-2 h-2 rounded-full bg-blue-500 mr-2 flex-shrink-0"></span> {detail.endpointId}
                                                    </span>
                                                ) : childCol.id === 'category' ? ( // Handle category badge for child
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getCategoryClasses(detail.category || 'Non-Critical')}`}>
                                                        {detail.category || 'N/A'}
                                                    </span>
                                                ) : childCol.id === 'networkExposure' ? ( // Handle exposure badge for child
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getNetworkExposureClasses(detail.networkExposure || 'Internal')}`}>
                                                        {detail.networkExposure || 'N/A'}
                                                    </span>
                                                ) : (
                                                    String((detail as any)[childCol.id] || 'N/A') // Access other properties dynamically
                                                )}
                                            </td>
                                        ))}
                                        {Array.from({ length: visibleParentColumns.length - groupedSoftwareChildColumns.length }).map((_, i) => (
                                            <td key={`empty-${detail.installId}-align-${i}`} className="px-6 py-3"></td>
                                        ))}
                                    </tr>
                                ))
                            }
                        </>
                      )}
                    </>
                  )}
                </React.Fragment>
              ))
            ) : (
              <tr>
                <td colSpan={visibleParentColumns.length} className="px-6 py-4 text-center text-gray-400 text-base">
                  No {currentView === 'endpoint' ? 'endpoints' : 'software entries'} found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {processedData.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-6 py-2 bg-teal-600 rounded-lg hover:bg-teal-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-75"
          >
            Previous
          </button>
          <span className="text-gray-300 text-base font-medium">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-6 py-2 bg-teal-600 rounded-lg hover:bg-teal-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-75"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default EndpointPage;