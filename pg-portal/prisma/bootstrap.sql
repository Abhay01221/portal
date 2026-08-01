CREATE TYPE "Role" AS ENUM ('OWNER','MANAGER','ACCOUNTANT');
CREATE TYPE "RoomStatus" AS ENUM ('AVAILABLE','OCCUPIED','MAINTENANCE');
CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE','INACTIVE','NOTICE_PERIOD');
CREATE TYPE "PaymentStatus" AS ENUM ('UPCOMING','PENDING','PARTIAL','PAID','OVERDUE','WAIVED');
CREATE TYPE "PaymentMode" AS ENUM ('CASH','BANK_TRANSFER','UPI','CHEQUE','ONLINE');

CREATE TABLE "User" (
  "id" text PRIMARY KEY, "name" text NOT NULL, "email" text NOT NULL UNIQUE,
  "emailVerified" timestamp, "passwordHash" text NOT NULL, "image" text,
  "role" "Role" NOT NULL DEFAULT 'OWNER', "isActive" boolean NOT NULL DEFAULT true,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "Account" (
  "id" text PRIMARY KEY, "userId" text NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "type" text NOT NULL, "provider" text NOT NULL, "providerAccountId" text NOT NULL,
  "refresh_token" text, "access_token" text, "expires_at" integer, "token_type" text,
  "scope" text, "id_token" text, "session_state" text,
  UNIQUE("provider","providerAccountId")
);
CREATE TABLE "Session" (
  "id" text PRIMARY KEY, "sessionToken" text NOT NULL UNIQUE,
  "userId" text NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "expires" timestamp NOT NULL
);
CREATE TABLE "VerificationToken" (
  "identifier" text NOT NULL, "token" text NOT NULL UNIQUE, "expires" timestamp NOT NULL,
  UNIQUE("identifier","token")
);
CREATE TABLE "Property" (
  "id" text PRIMARY KEY, "name" text NOT NULL, "address" text NOT NULL, "city" text NOT NULL,
  "state" text NOT NULL, "pincode" text NOT NULL, "description" text, "image" text,
  "ownerId" text NOT NULL REFERENCES "User"("id"), "isActive" boolean NOT NULL DEFAULT true,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "Room" (
  "id" text PRIMARY KEY, "propertyId" text NOT NULL REFERENCES "Property"("id") ON DELETE CASCADE,
  "roomNumber" text NOT NULL, "floor" integer NOT NULL DEFAULT 0, "capacity" integer NOT NULL DEFAULT 1,
  "monthlyRent" double precision NOT NULL, "deposit" double precision NOT NULL DEFAULT 0,
  "description" text, "amenities" text[] NOT NULL DEFAULT '{}', "status" "RoomStatus" NOT NULL DEFAULT 'AVAILABLE',
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
  UNIQUE("propertyId","roomNumber")
);
CREATE TABLE "Bed" (
  "id" text PRIMARY KEY, "roomId" text NOT NULL REFERENCES "Room"("id") ON DELETE CASCADE,
  "bedLabel" text NOT NULL, "isOccupied" boolean NOT NULL DEFAULT false,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
  UNIQUE("roomId","bedLabel")
);
CREATE TABLE "Tenant" (
  "id" text PRIMARY KEY, "propertyId" text NOT NULL REFERENCES "Property"("id"),
  "roomId" text NOT NULL REFERENCES "Room"("id"), "bedId" text UNIQUE,
  "name" text NOT NULL, "email" text, "phone" text NOT NULL, "alternatePhone" text,
  "photo" text, "idProofType" text, "idProofNumber" text, "occupation" text, "company" text,
  "emergencyContact" text, "emergencyPhone" text, "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE', "notes" text,
  "monthlyRent" double precision NOT NULL, "securityDeposit" double precision NOT NULL DEFAULT 0,
  "depositPaid" double precision NOT NULL DEFAULT 0, "dueDay" integer NOT NULL DEFAULT 1,
  "moveInDate" timestamp NOT NULL, "moveOutDate" timestamp, "agreementExpiry" timestamp,
  "noticePeriodDays" integer NOT NULL DEFAULT 30, "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "LeaseAgreement" (
  "id" text PRIMARY KEY, "tenantId" text NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "documentUrl" text, "startDate" timestamp NOT NULL, "endDate" timestamp NOT NULL,
  "monthlyRent" double precision NOT NULL, "securityDeposit" double precision NOT NULL,
  "terms" text, "isSigned" boolean NOT NULL DEFAULT false, "signedAt" timestamp,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "RentSchedule" (
  "id" text PRIMARY KEY, "tenantId" text NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "dueDate" timestamp NOT NULL, "rentAmount" double precision NOT NULL,
  "isProratedFirstMonth" boolean NOT NULL DEFAULT false, "prorationDays" integer,
  "isGenerated" boolean NOT NULL DEFAULT false, "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "Payment" (
  "id" text PRIMARY KEY, "tenantId" text NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "rentScheduleId" text, "rentAmount" double precision NOT NULL, "lateFeeAmount" double precision NOT NULL DEFAULT 0,
  "discountAmount" double precision NOT NULL DEFAULT 0, "totalDue" double precision NOT NULL,
  "amountPaid" double precision NOT NULL DEFAULT 0, "balance" double precision NOT NULL,
  "status" "PaymentStatus" NOT NULL, "dueDate" timestamp NOT NULL, "paidDate" timestamp,
  "paymentMode" "PaymentMode", "transactionRef" text, "notes" text,
  "lateFeeApplied" boolean NOT NULL DEFAULT false, "lateFeeAppliedAt" timestamp,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "Setting" (
  "id" text PRIMARY KEY, "propertyId" text UNIQUE, "lateFeeGracePeriodDays" integer NOT NULL DEFAULT 3,
  "lateFeeFlat" double precision NOT NULL DEFAULT 0, "lateFeeRecurringAmount" double precision NOT NULL DEFAULT 0,
  "lateFeeRecurringUnit" text NOT NULL DEFAULT 'DAILY', "gstEnabled" boolean NOT NULL DEFAULT false,
  "gstRate" double precision NOT NULL DEFAULT 18, "reminderDaysBefore" text NOT NULL DEFAULT '7,3,1',
  "reminderDaysAfter" text NOT NULL DEFAULT '1,3,7,15,30', "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "Activity" (
  "id" text PRIMARY KEY, "userId" text REFERENCES "User"("id"), "tenantId" text REFERENCES "Tenant"("id"),
  "type" text NOT NULL, "title" text NOT NULL, "description" text, "metadata" jsonb,
  "createdAt" timestamp NOT NULL DEFAULT now()
);
