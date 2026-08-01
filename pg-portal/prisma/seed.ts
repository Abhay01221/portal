/**
 * Seed script — realistic dummy data for Phase 1 development
 * 2 properties, ~15 rooms, ~25 tenants, 3 months payment history
 */
import "dotenv/config";
import { PrismaClient, PaymentStatus, PaymentMode, RoomStatus, TenantStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(offset: number): Date {
  const d = new Date();
  d.setMonth(d.getMonth() + offset, 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function computeStatus(amountPaid: number, totalDue: number, dueDate: Date): PaymentStatus {
  const today = new Date(); today.setHours(0,0,0,0);
  const due = new Date(dueDate); due.setHours(0,0,0,0);
  const soon = new Date(today); soon.setDate(today.getDate() + 7);
  if (amountPaid >= totalDue) return "PAID";
  if (amountPaid > 0) return "PARTIAL";
  if (due < today) return "OVERDUE";
  if (due <= soon) return "UPCOMING";
  return "PENDING";
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Seeding database...");

  // Clean slate
  await prisma.activity.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.rentSchedule.deleteMany();
  await prisma.leaseAgreement.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.room.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.property.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // ─── Owner User ───────────────────────────────────────────────────────────
  const hash = await bcrypt.hash("password123", 10);

  const owner = await prisma.user.create({
    data: {
      name: "Rajesh Sharma",
      email: "owner@pgportal.dev",
      passwordHash: hash,
      role: "OWNER",
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Priya Verma",
      email: "manager@pgportal.dev",
      passwordHash: hash,
      role: "MANAGER",
    },
  });

  const accountant = await prisma.user.create({
    data: {
      name: "Suresh Agarwal",
      email: "accountant@pgportal.dev",
      passwordHash: hash,
      role: "ACCOUNTANT",
    },
  });

  console.log("✅ Users created:", owner.email, manager.email, accountant.email);

  // ─── Global Settings ──────────────────────────────────────────────────────
  await prisma.setting.create({
    data: {
      propertyId: null,
      lateFeeGracePeriodDays: 3,
      lateFeeFlat: 200,
      lateFeeRecurringAmount: 50,
      lateFeeRecurringUnit: "DAILY",
    },
  });

  // ─── Property 1: Green Nest PG ────────────────────────────────────────────
  const prop1 = await prisma.property.create({
    data: {
      name: "Green Nest PG",
      address: "42, MG Road, Koramangala",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560034",
      description: "Premium PG accommodation for working professionals near Koramangala IT hub.",
      ownerId: owner.id,
    },
  });

  // ─── Property 2: Sunrise Residency ────────────────────────────────────────
  const prop2 = await prisma.property.create({
    data: {
      name: "Sunrise Residency",
      address: "18, Linking Road, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      description: "Comfortable PG near Bandra business district with all amenities.",
      ownerId: owner.id,
    },
  });

  console.log("✅ Properties created:", prop1.name, prop2.name);

  // ─── Rooms for Property 1 (8 rooms) ──────────────────────────────────────
  const roomsP1Data = [
    { roomNumber: "101", floor: 1, capacity: 2, monthlyRent: 8500, deposit: 17000, amenities: ["AC", "WiFi", "Attached Bath"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "102", floor: 1, capacity: 2, monthlyRent: 8500, deposit: 17000, amenities: ["AC", "WiFi", "Attached Bath"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "103", floor: 1, capacity: 1, monthlyRent: 12000, deposit: 24000, amenities: ["AC", "WiFi", "Attached Bath", "Balcony"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "201", floor: 2, capacity: 2, monthlyRent: 9000, deposit: 18000, amenities: ["AC", "WiFi", "Attached Bath"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "202", floor: 2, capacity: 2, monthlyRent: 9000, deposit: 18000, amenities: ["AC", "WiFi"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "203", floor: 2, capacity: 1, monthlyRent: 13000, deposit: 26000, amenities: ["AC", "WiFi", "Attached Bath", "Balcony"], status: "AVAILABLE" as RoomStatus },
    { roomNumber: "301", floor: 3, capacity: 3, monthlyRent: 7500, deposit: 15000, amenities: ["Fan", "WiFi"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "302", floor: 3, capacity: 3, monthlyRent: 7500, deposit: 15000, amenities: ["Fan", "WiFi"], status: "MAINTENANCE" as RoomStatus },
  ];

  const roomsP1 = await Promise.all(
    roomsP1Data.map((r) =>
      prisma.room.create({ data: { propertyId: prop1.id, ...r } })
    )
  );

  // Add beds for multi-occupancy rooms
  for (const room of roomsP1) {
    if (room.capacity >= 2) {
      await prisma.bed.createMany({
        data: Array.from({ length: room.capacity }, (_, i) => ({
          roomId: room.id,
          bedLabel: String.fromCharCode(65 + i), // A, B, C
        })),
      });
    }
  }

  // ─── Rooms for Property 2 (7 rooms) ──────────────────────────────────────
  const roomsP2Data = [
    { roomNumber: "A1", floor: 1, capacity: 1, monthlyRent: 18000, deposit: 36000, amenities: ["AC", "WiFi", "Attached Bath", "TV"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "A2", floor: 1, capacity: 1, monthlyRent: 18000, deposit: 36000, amenities: ["AC", "WiFi", "Attached Bath", "TV"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "B1", floor: 2, capacity: 2, monthlyRent: 14000, deposit: 28000, amenities: ["AC", "WiFi", "Attached Bath"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "B2", floor: 2, capacity: 2, monthlyRent: 14000, deposit: 28000, amenities: ["AC", "WiFi"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "C1", floor: 3, capacity: 1, monthlyRent: 20000, deposit: 40000, amenities: ["AC", "WiFi", "Attached Bath", "TV", "Balcony"], status: "OCCUPIED" as RoomStatus },
    { roomNumber: "C2", floor: 3, capacity: 2, monthlyRent: 15000, deposit: 30000, amenities: ["AC", "WiFi", "Attached Bath"], status: "AVAILABLE" as RoomStatus },
    { roomNumber: "D1", floor: 4, capacity: 3, monthlyRent: 11000, deposit: 22000, amenities: ["Fan", "WiFi"], status: "OCCUPIED" as RoomStatus },
  ];

  const roomsP2 = await Promise.all(
    roomsP2Data.map((r) =>
      prisma.room.create({ data: { propertyId: prop2.id, ...r } })
    )
  );

  for (const room of roomsP2) {
    if (room.capacity >= 2) {
      await prisma.bed.createMany({
        data: Array.from({ length: room.capacity }, (_, i) => ({
          roomId: room.id,
          bedLabel: String.fromCharCode(65 + i),
        })),
      });
    }
  }

  console.log("✅ Rooms and beds created");

  // ─── Tenants ──────────────────────────────────────────────────────────────
  // Property 1 tenants
  const tenantsP1 = [
    { name: "Arjun Mehta", email: "arjun.mehta@email.com", phone: "9876543210", room: roomsP1[0], rent: 8500, deposit: 17000, moveIn: daysAgo(120), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Software Engineer", company: "Infosys" },
    { name: "Kavita Singh", email: "kavita.s@email.com", phone: "9876543211", room: roomsP1[0], rent: 8500, deposit: 17000, moveIn: daysAgo(90), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Data Analyst", company: "Wipro" },
    { name: "Rahul Gupta", email: "rahul.g@email.com", phone: "9876543212", room: roomsP1[1], rent: 8500, deposit: 17000, moveIn: daysAgo(150), dueDay: 5, status: "ACTIVE" as TenantStatus, occupation: "UI Designer", company: "Flipkart" },
    { name: "Sneha Patel", email: "sneha.p@email.com", phone: "9876543213", room: roomsP1[1], rent: 8500, deposit: 17000, moveIn: daysAgo(60), dueDay: 5, status: "ACTIVE" as TenantStatus, occupation: "Marketing Manager", company: "Amazon" },
    { name: "Vikram Nair", email: null, phone: "9876543214", room: roomsP1[2], rent: 12000, deposit: 24000, moveIn: daysAgo(180), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Product Manager", company: "Myntra" },
    { name: "Ananya Reddy", email: "ananya.r@email.com", phone: "9876543215", room: roomsP1[3], rent: 9000, deposit: 18000, moveIn: daysAgo(45), dueDay: 10, status: "ACTIVE" as TenantStatus, occupation: "Content Writer", company: "Zomato" },
    { name: "Rohan Sharma", email: "rohan.s@email.com", phone: "9876543216", room: roomsP1[3], rent: 9000, deposit: 18000, moveIn: daysAgo(200), dueDay: 10, status: "NOTICE_PERIOD" as TenantStatus, occupation: "QA Engineer", company: "HCL" },
    { name: "Priya Iyer", email: "priya.i@email.com", phone: "9876543217", room: roomsP1[4], rent: 9000, deposit: 18000, moveIn: daysAgo(75), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Finance Analyst", company: "Deloitte" },
    { name: "Kunal Verma", email: "kunal.v@email.com", phone: "9876543218", room: roomsP1[6], rent: 7500, deposit: 15000, moveIn: daysAgo(100), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Student", company: "IIM Bangalore" },
    { name: "Meera Joshi", email: "meera.j@email.com", phone: "9876543219", room: roomsP1[6], rent: 7500, deposit: 15000, moveIn: daysAgo(30), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Nurse", company: "Manipal Hospital" },
  ];

  // Property 2 tenants
  const tenantsP2 = [
    { name: "Aditya Kapoor", email: "aditya.k@email.com", phone: "9876543220", room: roomsP2[0], rent: 18000, deposit: 36000, moveIn: daysAgo(200), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Investment Banker", company: "Goldman Sachs" },
    { name: "Shruti Malhotra", email: "shruti.m@email.com", phone: "9876543221", room: roomsP2[1], rent: 18000, deposit: 36000, moveIn: daysAgo(160), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "CA", company: "Ernst & Young" },
    { name: "Deepak Chandra", email: "deepak.c@email.com", phone: "9876543222", room: roomsP2[2], rent: 14000, deposit: 28000, moveIn: daysAgo(90), dueDay: 5, status: "ACTIVE" as TenantStatus, occupation: "Sales Manager", company: "Reliance" },
    { name: "Pooja Desai", email: "pooja.d@email.com", phone: "9876543223", room: roomsP2[2], rent: 14000, deposit: 28000, moveIn: daysAgo(120), dueDay: 5, status: "ACTIVE" as TenantStatus, occupation: "HR Manager", company: "TCS" },
    { name: "Nikhil Jain", email: "nikhil.j@email.com", phone: "9876543224", room: roomsP2[3], rent: 14000, deposit: 28000, moveIn: daysAgo(50), dueDay: 10, status: "ACTIVE" as TenantStatus, occupation: "Software Developer", company: "Tech Mahindra" },
    { name: "Riya Singh", email: "riya.s@email.com", phone: "9876543225", room: roomsP2[4], rent: 20000, deposit: 40000, moveIn: daysAgo(240), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Director", company: "Tata Consultancy" },
    { name: "Amit Tiwari", email: "amit.t@email.com", phone: "9876543226", room: roomsP2[6], rent: 11000, deposit: 22000, moveIn: daysAgo(70), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Intern", company: "Ola" },
    { name: "Neha Bhatt", email: "neha.b@email.com", phone: "9876543227", room: roomsP2[6], rent: 11000, deposit: 22000, moveIn: daysAgo(55), dueDay: 1, status: "ACTIVE" as TenantStatus, occupation: "Pharmacist", company: "Apollo Pharmacy" },
  ];

  const allTenantData = [...tenantsP1.map(t => ({ ...t, propertyId: prop1.id })), ...tenantsP2.map(t => ({ ...t, propertyId: prop2.id }))];

  const tenants = await Promise.all(
    allTenantData.map((t) =>
      prisma.tenant.create({
        data: {
          propertyId: t.propertyId,
          roomId: t.room.id,
          name: t.name,
          email: t.email ?? undefined,
          phone: t.phone,
          occupation: t.occupation,
          company: t.company,
          monthlyRent: t.rent,
          securityDeposit: t.deposit,
          depositPaid: t.deposit,
          dueDay: t.dueDay,
          moveInDate: t.moveIn,
          agreementExpiry: new Date(t.moveIn.getTime() + 365 * 24 * 60 * 60 * 1000),
          status: t.status,
          emergencyContact: "Parent",
          emergencyPhone: "9999900000",
        },
      })
    )
  );

  console.log(`✅ ${tenants.length} Tenants created`);

  // ─── Payments (3 months history + current month) ─────────────────────────
  const paymentRecords: { tenantId: string; dueDate: Date; rentAmount: number; amountPaid: number; paidDate: Date | null; paymentMode: PaymentMode | null; lateFeeAmount: number }[] = [];

  for (let i = 0; i < tenants.length; i++) {
    const t = tenants[i];
    const tData = allTenantData[i];

    // Generate 3 past months + current month
    for (let monthOffset = -3; monthOffset <= 0; monthOffset++) {
      const due = startOfMonth(monthOffset);
      due.setDate(tData.dueDay);

      // Skip if dueDate is before tenant moved in
      if (due < tData.moveIn) continue;

      // Simulate varied payment scenarios
      const scenario = (i + Math.abs(monthOffset)) % 10;
      let amountPaid = tData.rent;
      let paidDate: Date | null = null;
      let paymentMode: PaymentMode | null = null;
      let lateFeeAmount = 0;

      if (monthOffset < 0) {
        // Past months
        if (scenario < 6) {
          // Paid on time
          paidDate = new Date(due);
          paidDate.setDate(paidDate.getDate() - 2 + (i % 3));
          paymentMode = ["CASH", "UPI", "BANK_TRANSFER"][i % 3] as PaymentMode;
        } else if (scenario < 8) {
          // Paid late with late fee
          paidDate = new Date(due);
          paidDate.setDate(paidDate.getDate() + 7);
          lateFeeAmount = 200;
          paymentMode = "UPI" as PaymentMode;
        } else if (scenario === 8) {
          // Partial payment
          amountPaid = Math.round(tData.rent * 0.6);
          paidDate = new Date(due);
          paidDate.setDate(paidDate.getDate() + 3);
          paymentMode = "CASH" as PaymentMode;
        } else {
          // Paid exactly on time
          paidDate = new Date(due);
          paymentMode = "UPI" as PaymentMode;
        }
      } else {
        // Current month — mix of statuses
        if (i < 5) {
          // Paid this month
          paidDate = daysAgo(5 - i);
          paymentMode = "UPI" as PaymentMode;
        } else if (i < 8) {
          // Upcoming (due soon but not paid)
          paidDate = null;
          amountPaid = 0;
        } else if (i < 12) {
          // Overdue
          due.setDate(due.getDate() - 10); // make it overdue
          paidDate = null;
          amountPaid = i === 10 ? Math.round(tData.rent * 0.5) : 0; // one partial overdue
        } else {
          // Partial
          amountPaid = Math.round(tData.rent * 0.7);
          paidDate = daysAgo(3);
          paymentMode = "CASH" as PaymentMode;
        }
      }

      paymentRecords.push({ tenantId: t.id, dueDate: due, rentAmount: tData.rent, amountPaid, paidDate, paymentMode, lateFeeAmount });
    }
  }

  // Ensure we have some specific upcoming payments (due in 3-5 days)
  for (let i = 0; i < 4; i++) {
    paymentRecords.push({
      tenantId: tenants[i % tenants.length].id,
      dueDate: daysFromNow(3 + i),
      rentAmount: allTenantData[i % allTenantData.length].rent,
      amountPaid: 0,
      paidDate: null,
      paymentMode: null,
      lateFeeAmount: 0,
    });
  }

  // Create payment records
  for (const pr of paymentRecords) {
    const totalDue = pr.rentAmount + pr.lateFeeAmount;
    const balance = totalDue - pr.amountPaid;
    const status = computeStatus(pr.amountPaid, totalDue, pr.dueDate);

    await prisma.payment.create({
      data: {
        tenantId: pr.tenantId,
        rentAmount: pr.rentAmount,
        lateFeeAmount: pr.lateFeeAmount,
        totalDue,
        amountPaid: pr.amountPaid,
        balance,
        status,
        dueDate: pr.dueDate,
        paidDate: pr.paidDate,
        paymentMode: pr.paidDate ? pr.paymentMode : undefined,
        lateFeeApplied: pr.lateFeeAmount > 0,
        lateFeeAppliedAt: pr.lateFeeAmount > 0 ? pr.paidDate : undefined,
      },
    });
  }

  console.log(`✅ ${paymentRecords.length} Payment records created`);

  // ─── Activity Feed ────────────────────────────────────────────────────────
  const activities = [
    { type: "PAYMENT_RECEIVED", title: "Payment received from Arjun Mehta", description: "₹8,500 collected for January 2025", tenantId: tenants[0].id, createdAt: daysAgo(5) },
    { type: "TENANT_ADDED", title: "New tenant: Meera Joshi", description: "Moved into Room 301, Green Nest PG", tenantId: tenants[9].id, createdAt: daysAgo(30) },
    { type: "PAYMENT_OVERDUE", title: "Overdue payment — Kunal Verma", description: "₹7,500 overdue by 10 days", tenantId: tenants[8].id, createdAt: daysAgo(10) },
    { type: "PAYMENT_RECEIVED", title: "Payment received from Riya Singh", description: "₹20,000 collected via UPI", tenantId: tenants[tenants.length - 3].id, createdAt: daysAgo(3) },
    { type: "LEASE_EXPIRING", title: "Agreement expiring — Rohan Sharma", description: "Lease expires in 30 days", tenantId: tenants[6].id, createdAt: daysAgo(1) },
    { type: "PAYMENT_PARTIAL", title: "Partial payment from Neha Bhatt", description: "₹7,700 of ₹11,000 received", tenantId: tenants[tenants.length - 1].id, createdAt: daysAgo(3) },
    { type: "TENANT_NOTICE", title: "Notice period: Rohan Sharma", description: "Tenant has given 30-day notice", tenantId: tenants[6].id, createdAt: daysAgo(15) },
    { type: "PAYMENT_RECEIVED", title: "Payment received from Aditya Kapoor", description: "₹18,000 collected via bank transfer", tenantId: tenants[10].id, createdAt: daysAgo(2) },
  ];

  await Promise.all(
    activities.map((a) =>
      prisma.activity.create({
        data: {
          userId: owner.id,
          tenantId: a.tenantId,
          type: a.type,
          title: a.title,
          description: a.description,
          createdAt: a.createdAt,
        },
      })
    )
  );

  console.log(`✅ ${activities.length} Activity records created`);
  console.log("\n✅ Seeding complete!");
  console.log("\n📧 Login credentials:");
  console.log("  Owner:      owner@pgportal.dev / password123");
  console.log("  Manager:    manager@pgportal.dev / password123");
  console.log("  Accountant: accountant@pgportal.dev / password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
