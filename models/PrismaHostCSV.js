import { Schema, model, models } from 'mongoose';

const PrismaHostVulnSchema = new Schema(
  {
    Hostname: {
      type: String,
      required: true,
      trim: true, // Remove whitespace from both ends of a string
    },
    Distro: {
      type: String,
      required: true,
      trim: true,
    },
    "CVE ID": { // Use string for field names with spaces
      type: String,
      required: true,
      unique: true, // CVE IDs are typically unique identifiers
      trim: true,
    },
    "Compliance ID": {
      type: Number,
      required: true,
    },
    Result: {
      type: String,
      enum: ["fail", "pass", "info", "N/A"], // Restrict to a set of allowed values
      required: true,
    },
    Type: {
      type: String,
      required: true,
      trim: true,
    },
    Severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL", "NONE"], // Common severity levels
      required: true,
    },
    Packages: {
      type: String,
      trim: true,
    },
    "Package Version": {
      type: String,
      trim: true,
    },
    CVSS: {
      type: Number,
      min: 0,
      max: 10, // CVSS scores are typically between 0 and 10
    },
    Published: {
      type: Date, // Store as Date object for easier querying/sorting
      required: true,
    },
    "Vulnerability Link": {
      type: String,
      trim: true,
    },
    Agentless: {
      type: Boolean,
      default: false,
    },
    "Account ID": {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Check if the model already exists to prevent redefinition issues in Next.js hot-reloading
const PrismaHostVuln = models.PrismaHostVuln || model('PrismaHostVuln', PrismaHostVulnSchema);

export default PrismaHostVuln;