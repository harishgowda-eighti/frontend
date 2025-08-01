'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';

// --- 1. Define Vulnerability Data Types (Interfaces) ---
interface Vulnerability {
  id: string; // Unique ID for the vulnerability instance (e.g., UUID, scan result ID)
  source: 'SCA Scan' | 'SAST Tool' | 'Penetration Test' | 'Tenable.io' | 'Rapid7 InsightVM' | 'CSPM Tool' | 'CIS Benchmark';
  category: 'Third-Party Library' | 'Code Vulnerability' | 'Network Weakness' | 'Configuration Issue' | 'Cloud Misconfiguration' | 'Compliance Drift' | 'License Compliance';
  issueName: string; // e.g., "SQL Injection", "Outdated Lodash", "Public S3 Bucket"
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  description: string; // Brief description of the vulnerability
  hostName: string; // Renamed from affectedAsset - Name or identifier of the affected asset (e.g., 'webapp-frontend', 'server-prod-01')
  assetType: 'Server' | 'Application' | 'Database' | 'Network Device' | 'Cloud Resource' | 'Code Repository'; // Type of the affected asset
  status: 'Open' | 'In Progress' | 'Remediated' | 'False Positive' | 'Accepted Risk';
  discoveryDate: string; // Date detected (YYYY-MM-DD)
  lastScannedDate: string; // Last time asset was scanned (YYYY-MM-DD)
  remediationTargetDate?: string; // Target date for remediation (YYYY-MM-DD)
  cveId?: string; // Common Vulnerabilities and Exposures ID (if applicable)
  cvssScore?: number; // Common Vulnerability Scoring System (e.g., 9.8)
  ownerTeam?: string; // Team responsible for remediation (e.g., 'Web Ops', 'DevOps')
  remediationSteps: string; // Suggested steps for remediation
  referenceLinks?: string[]; // URLs to more info, fix guides

  // NEW COLUMNS ADDED:
  ipAddress?: string; // IP
  cloudId?: string; // Cloud ID (e.g., AWS account ID, Azure Subscription ID)
  resourceId?: string; // Resource ID (e.g., i-instance-id, VM name)
  dns?: string; // DNS
  patchAvailableDate?: string; // Patch Available Date (YYYY-MM-DD)
  epssScore?: number; // EPSS Score (Exploit Prediction Scoring System)
  proofOfFindings?: string; // Proof of Findings (e.g., link to screenshot, scan report)
  businessUnit?: string; // Business Unit
}

// --- Define Column Type (similar to your Endpoint code) ---
interface Column {
  id: keyof Vulnerability | string; // Use keyof Vulnerability for type safety
  label: string;
  filterable: boolean;
  sortable: boolean;
}

// --- 2. Mock Data for Vulnerabilities ---
const initialVulnerabilities: Vulnerability[] = [
  {
    id: 'VULN-SCA-001',
    source: 'SCA Scan',
    category: 'Third-Party Library',
    issueName: 'Outdated Lodash (CVE-2021-XXXXX)',
    severity: 'High',
    description: 'Lodash < 4.17.21 is vulnerable to prototype pollution. Affects multiple web apps.',
    hostName: 'web-app-user-portal', // Renamed from affectedAsset
    assetType: 'Application',
    status: 'Open',
    discoveryDate: '2025-07-20',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-15',
    cveId: 'CVE-2021-XXXXX',
    cvssScore: 7.5,
    ownerTeam: 'Frontend Dev',
    remediationSteps: 'Upgrade Lodash to 4.17.21 or newer.',
    referenceLinks: ['https://nvd.nist.gov/vuln/detail/CVE-2021-XXXXX'],
    // NEW FIELDS
    ipAddress: '10.0.1.10',
    cloudId: 'AWS-123456789012',
    resourceId: 'i-0a1b2c3d4e5f6g7h8',
    dns: 'user-portal.example.com',
    patchAvailableDate: '2025-07-21',
    epssScore: 0.85,
    proofOfFindings: 'Link to SCA report scan-001.pdf',
    businessUnit: 'E-commerce',
  },
  {
    id: 'VULN-SAST-002',
    source: 'SAST Tool',
    category: 'Code Vulnerability',
    issueName: 'SQL Injection',
    severity: 'Critical',
    description: 'Untrusted input used in SQL query in `UserService.java`.',
    hostName: 'backend-auth-service',
    assetType: 'Application',
    status: 'Open',
    discoveryDate: '2025-07-18',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-01',
    cveId: 'CWE-89',
    cvssScore: 9.8,
    ownerTeam: 'Backend Dev',
    remediationSteps: 'Use prepared statements or parameterized queries for all database interactions.',
    referenceLinks: ['https://owasp.org/www-community/attacks/SQL_Injection'],
    // NEW FIELDS
    ipAddress: '10.0.2.20',
    cloudId: 'Azure-abcdefg-1234',
    resourceId: 'vm-auth-service-01',
    dns: 'auth.internal.example.com',
    patchAvailableDate: 'N/A', // No direct patch for code vulnerability
    epssScore: 0.95,
    proofOfFindings: 'Link to SAST finding ID: 45678',
    businessUnit: 'Core Services',
  },
  {
    id: 'VULN-PEN-003',
    source: 'Penetration Test',
    category: 'Network Weakness',
    issueName: 'Weak SSH Passwords',
    severity: 'Medium',
    description: 'SSH server on `prod-linux-db-01` allows weak passwords.',
    hostName: 'prod-linux-db-01',
    assetType: 'Server',
    status: 'In Progress',
    discoveryDate: '2025-07-15',
    lastScannedDate: '2025-07-15',
    remediationTargetDate: '2025-08-10',
    ownerTeam: 'Infra Ops',
    remediationSteps: 'Enforce strong password policies and consider key-based authentication.',
    referenceLinks: ['https://example.com/pentest-report-2025-001'],
    // NEW FIELDS
    ipAddress: '172.16.1.5',
    cloudId: 'On-Prem', // Mark On-Prem
    resourceId: 'On-Prem', // Mark On-Prem
    dns: 'db01.prod.local',
    patchAvailableDate: 'N/A', // No specific patch, a configuration fix
    epssScore: 0.70,
    proofOfFindings: 'Screenshot: ssh-weak-pass.png',
    businessUnit: 'IT Infra',
  },
  {
    id: 'VULN-TEN-004',
    source: 'Tenable.io',
    category: 'Configuration Issue',
    issueName: 'Unpatched Apache Log4j (CVE-2021-44228)',
    severity: 'Critical',
    description: 'Apache Log4j vulnerability detected on `app-server-eu-05`.',
    hostName: 'app-server-eu-05',
    assetType: 'Server',
    status: 'Open',
    discoveryDate: '2025-07-23',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-07-28',
    cveId: 'CVE-2021-44228',
    cvssScore: 10.0,
    ownerTeam: 'DevOps EU',
    remediationSteps: 'Upgrade Log4j to version 2.17.1 or apply mitigation techniques.',
    referenceLinks: ['https://nvd.nist.gov/vuln/detail/CVE-2021-44228'],
    // NEW FIELDS
    ipAddress: '54.200.10.15',
    cloudId: 'AWS-098765432109',
    resourceId: 'i-fedcba9876543210f',
    dns: 'app-eu.example.com',
    patchAvailableDate: '2021-12-10', // Date when patch was available
    epssScore: 0.98,
    proofOfFindings: 'Tenable scan report ID: 987654',
    businessUnit: 'European Operations',
  },
  {
    id: 'VULN-R7-005',
    source: 'Rapid7 InsightVM',
    category: 'Code Vulnerability',
    issueName: 'Outdated Windows Server (CVE-2024-XXXXX)',
    severity: 'High',
    description: 'Windows Server 2016 `fileshare-nyc` missing critical security patches.',
    hostName: 'fileshare-nyc',
    assetType: 'Server',
    status: 'Open',
    discoveryDate: '2025-07-22',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-05',
    cveId: 'CVE-2024-XXXXX',
    cvssScore: 8.8,
    ownerTeam: 'IT Operations',
    remediationSteps: 'Apply latest Windows security updates.',
    referenceLinks: ['https://msrc.microsoft.com/update-guide/'],
    // NEW FIELDS
    ipAddress: '192.168.50.25',
    cloudId: 'On-Prem',
    resourceId: 'On-Prem',
    dns: 'fileshare.corp.local',
    patchAvailableDate: '2024-06-11',
    epssScore: 0.92,
    proofOfFindings: 'InsightVM scan results link',
    businessUnit: 'IT Infra',
  },
  {
    id: 'VULN-CSPM-006',
    source: 'CSPM Tool',
    category: 'Cloud Misconfiguration',
    issueName: 'Public S3 Bucket',
    severity: 'Critical',
    description: 'S3 bucket `customer-data-raw` is publicly accessible. Contains sensitive data.',
    hostName: 'AWS S3: customer-data-raw', // Host Name is the S3 bucket name
    assetType: 'Cloud Resource',
    status: 'Open',
    discoveryDate: '2025-07-21',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-07-26',
    ownerTeam: 'Cloud Security',
    remediationSteps: 'Restrict S3 bucket policy to private access; enforce block public access.',
    referenceLinks: ['https://aws.amazon.com/s3/features/block-public-access/'],
    // NEW FIELDS
    ipAddress: 'N/A', // S3 buckets don't have direct IPs
    cloudId: 'AWS-123456789012',
    resourceId: 'customer-data-raw',
    dns: 'customer-data-raw.s3.amazonaws.com',
    patchAvailableDate: 'N/A', // Configuration fix
    epssScore: 0.99,
    proofOfFindings: 'CSPM alert ID: BUCKET-PUB-001',
    businessUnit: 'Data Management',
  },
  {
    id: 'VULN-CIS-007',
    source: 'CIS Benchmark',
    category: 'Compliance Drift',
    issueName: 'Unrestricted Ingress on Port 22',
    severity: 'Medium',
    description: 'Security group `sg-web-public` allows SSH from 0.0.0.0/0.',
    hostName: 'AWS Security Group: sg-web-public',
    assetType: 'Cloud Resource',
    status: 'In Progress',
    discoveryDate: '2025-07-20',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-01',
    ownerTeam: 'Network Ops',
    remediationSteps: 'Restrict SSH ingress to trusted IP ranges.',
    referenceLinks: ['https://www.cisecurity.org/benchmark/aws'],
    // NEW FIELDS
    ipAddress: 'N/A', // Security groups don't have direct IPs
    cloudId: 'AWS-123456789012',
    resourceId: 'sg-web-public-abcdefg',
    dns: 'N/A',
    patchAvailableDate: 'N/A', // Configuration fix
    epssScore: 0.60,
    proofOfFindings: 'CIS Benchmark report section 2.1',
    businessUnit: 'Cloud Infra',
  },
  {
    id: 'VULN-SCA-008',
    source: 'SCA Scan',
    category: 'License Compliance',
    issueName: 'GPL Licensed Dependency',
    severity: 'Low',
    description: 'Project `internal-reporting-tool` uses `GPL-3.0` licensed dependency.',
    hostName: 'internal-reporting-tool',
    assetType: 'Code Repository',
    status: 'Accepted Risk',
    discoveryDate: '2025-07-10',
    lastScannedDate: '2025-07-24',
    ownerTeam: 'Legal',
    remediationSteps: 'Review legal implications or replace dependency if necessary.',
    referenceLinks: [],
    // NEW FIELDS
    ipAddress: 'N/A',
    cloudId: 'On-Prem',
    resourceId: 'On-Prem',
    dns: 'N/A',
    patchAvailableDate: 'N/A',
    epssScore: 0.10,
    proofOfFindings: 'SCA license report line 15',
    businessUnit: 'Legal & Compliance',
  },
  {
    id: 'VULN-SAST-009',
    source: 'SAST Tool',
    category: 'Code Vulnerability',
    issueName: 'Hardcoded API Key',
    severity: 'High',
    description: 'API key found hardcoded in `config.py` in `notification-service`.',
    hostName: 'notification-service',
    assetType: 'Application',
    status: 'Remediated',
    discoveryDate: '2025-07-05',
    lastScannedDate: '2025-07-06',
    cveId: 'OWASP A2:Sensitive Data Exposure',
    cvssScore: 8.0,
    ownerTeam: 'Dev Team A',
    remediationSteps: 'Move API key to secure environment variables or a secrets manager.',
    referenceLinks: ['https://owasp.org/www-project-top-ten/2017/A2_2017-Broken_Authentication'],
    // NEW FIELDS
    ipAddress: '10.0.3.30',
    cloudId: 'GCP-project-id-123',
    resourceId: 'cloud-run-notif-svc',
    dns: 'notif-svc.gcp.example.com',
    patchAvailableDate: 'N/A',
    epssScore: 0.90,
    proofOfFindings: 'Git commit hash: abcdef123',
    businessUnit: 'Marketing Tech',
  },
  {
    id: 'VULN-TEN-010',
    source: 'Tenable.io',
    category: 'Network Weakness',
    issueName: 'SMB NTLMv1 Enabled',
    severity: 'Medium',
    description: 'SMB server `fileserver-old` allows NTLMv1 authentication.',
    hostName: 'fileserver-old',
    assetType: 'Server',
    status: 'Open',
    discoveryDate: '2025-07-19',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-12',
    cvssScore: 6.5,
    ownerTeam: 'Windows Admin',
    remediationSteps: 'Disable NTLMv1 and enforce NTLMv2 or Kerberos.',
    referenceLinks: ['https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/ntlm-blocking-and-extended-protection'],
    // NEW FIELDS
    ipAddress: '192.168.10.100',
    cloudId: 'On-Prem',
    resourceId: 'On-Prem',
    dns: 'fileserver.legacy.local',
    patchAvailableDate: 'N/A', // Configuration change
    epssScore: 0.75,
    proofOfFindings: 'Tenable scan result ID: 555666',
    businessUnit: 'IT Infra',
  },
  {
    id: 'VULN-TEN-011',
    source: 'Tenable.io',
    category: 'Configuration Issue',
    issueName: 'Outdated SSL/TLS Version',
    severity: 'High',
    description: 'Web server `legacy-portal` uses TLS 1.0/1.1.',
    hostName: 'legacy-portal',
    assetType: 'Application',
    status: 'Open',
    discoveryDate: '2025-07-20',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-10',
    cvssScore: 7.0,
    ownerTeam: 'Web Ops',
    remediationSteps: 'Disable TLS 1.0/1.1; enforce TLS 1.2 or higher.',
    referenceLinks: [],
    ipAddress: '203.0.113.5',
    cloudId: 'Azure-xyz-7890',
    resourceId: 'vm-legacy-portal',
    dns: 'legacy.external.com',
    patchAvailableDate: 'N/A',
    epssScore: 0.80,
    proofOfFindings: 'Tenable scan - SSL/TLS check',
    businessUnit: 'E-commerce',
  },
  {
    id: 'VULN-SAST-012',
    source: 'SAST Tool',
    category: 'Code Vulnerability',
    issueName: 'Cross-Site Scripting (XSS)',
    severity: 'High',
    description: 'Reflected XSS vulnerability in search parameter.',
    hostName: 'public-search-service',
    assetType: 'Application',
    status: 'Open',
    discoveryDate: '2025-07-23',
    lastScannedDate: '2025-07-24',
    remediationTargetDate: '2025-08-05',
    cveId: 'CWE-79',
    cvssScore: 7.8,
    ownerTeam: 'Frontend Dev',
    remediationSteps: 'Sanitize all user-controlled input before rendering to the DOM.',
    referenceLinks: ['https://owasp.org/www-community/attacks/xss/'],
    ipAddress: '10.0.1.15',
    cloudId: 'AWS-123456789012',
    resourceId: 'lambda-search-api',
    dns: 'search.example.com',
    patchAvailableDate: 'N/A',
    epssScore: 0.88,
    proofOfFindings: 'SAST report Line: 345',
    businessUnit: 'Product Dev',
  },
];

// --- 3. Define Columns for Vulnerabilities ---
const vulnerabilityColumns: Column[] = [
  { id: 'id', label: 'ID', filterable: true, sortable: true },
  { id: 'source', label: 'Source', filterable: true, sortable: true },
  { id: 'category', label: 'Category', filterable: true, sortable: true },
  { id: 'issueName', label: 'Issue Name', filterable: true, sortable: true },
  { id: 'severity', label: 'Severity', filterable: true, sortable: true },
  { id: 'description', label: 'Description', filterable: true, sortable: true },
  { id: 'hostName', label: 'Host Name', filterable: true, sortable: true }, // CHANGED LABEL
  { id: 'assetType', label: 'Asset Type', filterable: true, sortable: true },
  { id: 'status', label: 'Status', filterable: true, sortable: true },
  { id: 'discoveryDate', label: 'Discovery Date', filterable: true, sortable: true },
  { id: 'lastScannedDate', label: 'Last Scanned Date', filterable: true, sortable: true },
  { id: 'remediationTargetDate', label: 'Remediation Target', filterable: true, sortable: true },
  { id: 'cveId', label: 'CVE/CWE ID', filterable: true, sortable: true },
  { id: 'cvssScore', label: 'CVSS Score', filterable: true, sortable: true },
  { id: 'ownerTeam', label: 'Owner Team', filterable: true, sortable: true },
  { id: 'remediationSteps', label: 'Remediation Steps', filterable: true, sortable: true },
  { id: 'referenceLinks', label: 'References', filterable: false, sortable: false },

  // NEW COLUMNS ADDED:
  { id: 'ipAddress', label: 'IP', filterable: true, sortable: true },
  { id: 'cloudId', label: 'Cloud ID', filterable: true, sortable: true },
  { id: 'resourceId', label: 'Resource ID', filterable: true, sortable: true },
  { id: 'dns', label: 'DNS', filterable: true, sortable: true },
  { id: 'patchAvailableDate', label: 'Patch Avail Date', filterable: true, sortable: true },
  { id: 'epssScore', label: 'EPSS Score', filterable: true, sortable: true },
  { id: 'proofOfFindings', label: 'Proof of Findings', filterable: true, sortable: true },
  { id: 'businessUnit', label: 'Business Unit', filterable: true, sortable: true },
];

// --- Main Vulnerabilities Page Component ---
const Vulnerabilitiespage = () => {
  const [vulnerabilities] = useState<Vulnerability[]>(initialVulnerabilities);
  const [filters, setFilters] = useState<{ [key: string]: string }>({});
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(() => {
    return new Set(vulnerabilityColumns.map(col => col.id));
  });
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);

  // Utility function for numerical comparison (e.g., CVSS, EPSS)
  const compareNumbers = useCallback((n1: number | undefined, n2: number | undefined): number => {
    const val1 = n1 ?? -Infinity; // Treat undefined/null as lowest for sorting
    const val2 = n2 ?? -Infinity;
    if (val1 > val2) return 1;
    if (val1 < val2) return -1;
    return 0;
  }, []);


  // --- Filter and Sort Logic ---
  const processedData = useMemo(() => {
    let currentVulnerabilities = [...vulnerabilities];

    currentVulnerabilities = currentVulnerabilities.filter(vuln => {
      return vulnerabilityColumns.every(col => {
        if (!col.filterable || !filters[col.id]) {
          return true;
        }

        const filterValue = filters[col.id].toLowerCase().trim();
        let cellValue: any = (vuln as any)[col.id]; // Access dynamically

        // Special handling for CVSS Score and EPSS Score (numerical comparison)
        if ((col.id === 'cvssScore' || col.id === 'epssScore') && (filterValue.startsWith('>') || filterValue.startsWith('<'))) {
          const operator = filterValue[0];
          const targetScore = parseFloat(filterValue.substring(1).trim());
          if (isNaN(targetScore)) return true; // Ignore if target score is not a number

          const actualScore = typeof cellValue === 'number' ? cellValue : parseFloat(String(cellValue));
          if (isNaN(actualScore)) return false; // If no numeric score, don't match

          if (operator === '>') return actualScore > targetScore;
          if (operator === '<') return actualScore < targetScore;
          return false;
        }

        // Default string inclusion check for other filters or when no operator
        return String(cellValue || '').toLowerCase().includes(filterValue);
      });
    });

    if (sortConfig.key !== null) {
      currentVulnerabilities.sort((a, b) => {
        const aValue = (a as any)[sortConfig.key!];
        const bValue = (b as any)[sortConfig.key!];

        // Custom sorting for CVSS Score (numerical)
        if (sortConfig.key === 'cvssScore') {
          return sortConfig.direction === 'asc' ? compareNumbers(aValue, bValue) : -compareNumbers(aValue, bValue);
        }
        // Custom sorting for EPSS Score (numerical)
        if (sortConfig.key === 'epssScore') {
          return sortConfig.direction === 'asc' ? compareNumbers(aValue, bValue) : -compareNumbers(aValue, bValue);
        }
        // Custom sorting for Severity (fixed order)
        const severityOrder = ['Critical', 'High', 'Medium', 'Low', 'Informational'];
        if (sortConfig.key === 'severity') {
            const indexA = severityOrder.indexOf(a.severity);
            const indexB = severityOrder.indexOf(b.severity);
            const comparison = indexA - indexB;
            return sortConfig.direction === 'asc' ? comparison : -comparison;
        }

        // Default string comparison for other columns
        const stringA = String(aValue || '');
        const stringB = String(bValue || '');

        if (stringA < stringB) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (stringA > stringB) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return currentVulnerabilities;
  }, [vulnerabilities, filters, sortConfig, compareNumbers]); // Added compareNumbers to dependency array

  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return processedData.slice(startIndex, endIndex);
  }, [processedData, currentPage, itemsPerPage]);

  const visibleColumns = useMemo(() => {
    return vulnerabilityColumns.filter(col => visibleColumnIds.has(col.id));
  }, [visibleColumnIds]);

  // --- CSV Export Data Preparation ---
  const exportData = useMemo(() => {
    return {
      data: processedData, // Already filtered and sorted
      columns: vulnerabilityColumns, // All columns for export
      filename: 'vulnerability_overview.csv',
    };
  }, [processedData]);

  // --- CSV Download Handler (similar to your code) ---
  const downloadCsv = useCallback(() => {
    const { data, columns, filename } = exportData;

    const escapeCsvValue = (value: string | number | undefined | null | string[]): string => {
      if (value === undefined || value === null) return '';
      if (Array.isArray(value)) return `"${value.join('; ').replace(/"/g, '""')}"`; // Handle array of strings
      const strValue = String(value);
      if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
        return `"${strValue.replace(/"/g, '""')}"`;
      }
      return strValue;
    };

    const header = columns.map(col => escapeCsvValue(col.label)).join(',');
    const rows = data.map(row => {
      return columns.map(col => {
        let value: any = (row as any)[col.id]; // Access dynamically

        // Special handling for cloudId/resourceId to always show "On-Prem" if not cloud
        if ((col.id === 'cloudId' || col.id === 'resourceId') && (value === undefined || value === null || value === '')) {
            value = 'On-Prem';
        }
        // For numbers, ensure they are not output as 'undefined' or 'null'
        if (typeof value === 'number' && (col.id === 'cvssScore' || col.id === 'epssScore')) {
            value = value.toFixed(2); // Format numbers for CSV
        }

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
  }, [exportData]);


  // --- Event Handlers (adjusted for single table) ---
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


  // --- Badge Styling Functions (re-purposed for vulnerabilities) ---
  const getSeverityClasses = (severity: Vulnerability['severity']) => {
    switch (severity) {
      case 'Critical': return 'bg-red-600 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Medium': return 'bg-yellow-400 text-gray-900';
      case 'Low': return 'bg-blue-400 text-white';
      case 'Informational': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  const getStatusClasses = (status: Vulnerability['status']) => {
    switch (status) {
      case 'Open': return 'bg-red-500 text-red-900';
      case 'In Progress': return 'bg-yellow-500 text-yellow-900';
      case 'Remediated': return 'bg-green-500 text-green-900';
      case 'False Positive': return 'bg-gray-500 text-white';
      case 'Accepted Risk': return 'bg-blue-600 text-white';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  const getSourceCategoryClasses = (category: Vulnerability['category']) => {
    switch (category) {
      case 'Third-Party Library': return 'bg-purple-600 text-white';
      case 'Code Vulnerability': return 'bg-indigo-600 text-white';
      case 'Network Weakness': return 'bg-pink-600 text-white';
      case 'Configuration Issue': return 'bg-cyan-600 text-white';
      case 'Cloud Misconfiguration': return 'bg-teal-600 text-white';
      case 'Compliance Drift': return 'bg-lime-600 text-white';
      case 'License Compliance': return 'bg-amber-600 text-white';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  // --- Render Method (adapted from your EndpointPage structure) ---
  return (
    <div className="p-4 sm:p-6 md:p-8 bg-gray-900 min-h-screen text-white font-sans">
      <h1 className="text-3xl sm:text-4xl font-bold text-teal-400 mb-6 text-center">
        Vulnerability Overview
      </h1>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 md:space-x-4">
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
              {vulnerabilityColumns.map(col => (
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
              {visibleColumns.map(col => (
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
              paginatedData.map((vuln: Vulnerability) => (
                <tr key={vuln.id} className="hover:bg-gray-700 transition duration-150 ease-in-out">
                  {visibleColumns.map(col => (
                    <td key={`${vuln.id}-${col.id}`} className="px-6 py-4 whitespace-nowrap text-sm">
                      {col.id === 'severity' ? (
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityClasses(vuln.severity)}`}>
                          {vuln.severity}
                        </span>
                      ) : col.id === 'status' ? (
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(vuln.status)}`}>
                          {vuln.status}
                        </span>
                      ) : col.id === 'category' ? (
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSourceCategoryClasses(vuln.category)}`}>
                          {vuln.category}
                        </span>
                      ) : col.id === 'referenceLinks' ? (
                        <div className="flex flex-wrap gap-1">
                            {vuln.referenceLinks && vuln.referenceLinks.length > 0 ? (
                                vuln.referenceLinks.map((link, idx) => (
                                    <a
                                        key={idx}
                                        href={link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-400 hover:underline text-xs"
                                    >
                                        Link {idx + 1}
                                    </a>
                                ))
                            ) : (
                                <span className="text-gray-400">N/A</span>
                            )}
                        </div>
                      ) : col.id === 'description' || col.id === 'remediationSteps' || col.id === 'proofOfFindings' ? (
                        <span className="text-gray-200 block max-w-xs truncate" title={String((vuln as any)[col.id] || '')}>
                            {String((vuln as any)[col.id] || 'N/A')}
                        </span>
                      ) : col.id === 'ipAddress' || col.id === 'dns' || col.id === 'patchAvailableDate' || col.id === 'businessUnit' || col.id === 'ownerTeam' || col.id === 'hostName' || col.id === 'assetType' || col.id === 'discoveryDate' || col.id === 'lastScannedDate' || col.id === 'remediationTargetDate' || col.id === 'cveId' || col.id === 'issueName' || col.id === 'source' ? (
                        <span className="text-gray-200">{String((vuln as any)[col.id] || 'N/A')}</span>
                    ) : col.id === 'cloudId' || col.id === 'resourceId' ? (
                        <span className="text-gray-200">{String((vuln as any)[col.id] || 'On-Prem')}</span> // Specific for cloud/on-prem
                    ) : col.id === 'cvssScore' || col.id === 'epssScore' ? (
                        <span className="text-gray-200">{typeof (vuln as any)[col.id] === 'number' ? (vuln as any)[col.id].toFixed(2) : 'N/A'}</span> // Format numbers
                    ) : (
                        <span className="text-gray-200">{String((vuln as any)[col.id] || 'N/A')}</span>
                    )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={visibleColumns.length} className="px-6 py-4 text-center text-gray-400 text-base">
                  No vulnerabilities found matching your criteria.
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

export default Vulnerabilitiespage;