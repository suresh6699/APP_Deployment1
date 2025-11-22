const fileManager = require('./services/fileManager');
const fs = require('fs');
const path = require('path');

/**
 * Clear all existing data and create fresh test data
 */
function seedFreshData() {
  console.log('🧹 Clearing all existing data...\n');
  
  // Clear data directories
  const dataDir = './data';
  const directories = [
    'customers',
    'transactions',
    'chat',
    'renewals',
    'deleted_customers',
    'transactions_deleted',
    'chat_deleted',
    'renewals_deleted',
    'days',
    'accounts',
    'account_transactions'
  ];
  
  directories.forEach(dir => {
    const fullPath = path.join(dataDir, dir);
    if (fs.existsSync(fullPath)) {
      fs.rmSync(fullPath, { recursive: true, force: true });
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`  ✅ Cleared ${dir}`);
    }
  });
  
  console.log('\n📝 Creating fresh test data...\n');
  
  // Create a single line
  const lineId = Date.now().toString();
  const line = {
    id: lineId,
    name: "Main Finance Line",
    type: "Daily",
    days: ["Monday", "Friday"],
    amount: 100000,
    currentBF: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  fileManager.writeJSON('lines.json', [line]);
  console.log(`✅ Created line: "${line.name}" (ID: ${lineId})`);
  
  // Create days for the line
  const days = ["Monday", "Friday"];
  fileManager.writeJSON(`days/${lineId}.json`, days);
  console.log(`✅ Created days: ${days.join(', ')}\n`);
  
  // Helper to create customer data
  const createCustomer = (id, name, village, phone, takenAmount, interest, pc, date, weeks = 12) => {
    const internalId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      id,
      internalId,
      name,
      village,
      phone,
      takenAmount,
      interest,
      pc,
      date,
      weeks,
      profileImage: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  };
  
  // Monday customers
  console.log('📅 Monday Customers:');
  const mondayCustomers = [
    createCustomer("1", "Rajesh Kumar", "Green Valley", "9876543210", 5000, "500", "50", "2025-10-01"),
    createCustomer("2", "Priya Sharma", "Riverside", "9876543211", 10000, "1000", "100", "2025-10-15"),
    createCustomer("3", "Amit Patel", "Hillside", "9876543212", 7500, "750", "75", "2025-11-01"),
    createCustomer("4", "Sunita Devi", "Lakeside", "9876543213", 3000, "300", "30", "2025-11-05")
  ];
  
  fileManager.writeJSON(`customers/${lineId}/Monday.json`, mondayCustomers);
  
  mondayCustomers.forEach(c => {
    console.log(`  ✅ ${c.id}. ${c.name} - ₹${c.takenAmount} (${c.village})`);
  });
  
  // Add transactions for Monday customers
  // Customer 1: Full payment (no pending)
  const cust1Trans = [
    { id: Date.now().toString(), amount: 5000, date: "2025-11-06", comment: "Full payment", customerName: "Rajesh Kumar", createdAt: new Date().toISOString() }
  ];
  fileManager.writeJSON(`transactions/${lineId}/Monday/${mondayCustomers[0].internalId}.json`, cust1Trans);
  console.log(`    💰 Paid: ₹5000 (Cleared)`);
  
  // Customer 2: Partial payment (pending)
  const cust2Trans = [
    { id: (Date.now() + 1).toString(), amount: 3000, date: "2025-10-20", comment: "Partial payment 1", customerName: "Priya Sharma", createdAt: new Date().toISOString() },
    { id: (Date.now() + 2).toString(), amount: 2000, date: "2025-10-25", comment: "Partial payment 2", customerName: "Priya Sharma", createdAt: new Date().toISOString() }
  ];
  fileManager.writeJSON(`transactions/${lineId}/Monday/${mondayCustomers[1].internalId}.json`, cust2Trans);
  console.log(`    💰 Paid: ₹5000 | Pending: ₹5000`);
  
  // Customer 3: Partial payment (pending)
  const cust3Trans = [
    { id: (Date.now() + 3).toString(), amount: 2500, date: "2025-11-03", comment: "First installment", customerName: "Amit Patel", createdAt: new Date().toISOString() }
  ];
  fileManager.writeJSON(`transactions/${lineId}/Monday/${mondayCustomers[2].internalId}.json`, cust3Trans);
  console.log(`    💰 Paid: ₹2500 | Pending: ₹5000`);
  
  // Customer 4: No payment (full pending)
  fileManager.writeJSON(`transactions/${lineId}/Monday/${mondayCustomers[3].internalId}.json`, []);
  console.log(`    💰 Paid: ₹0 | Pending: ₹3000`);
  
  // Friday customers
  console.log('\n📅 Friday Customers:');
  const fridayCustomers = [
    createCustomer("1", "Vikram Singh", "Meadowlands", "9876543214", 8000, "800", "80", "2025-10-10"),
    createCustomer("2", "Anjali Reddy", "Sunset Park", "9876543215", 12000, "1200", "120", "2025-10-20"),
    createCustomer("3", "Ramesh Gupta", "Garden City", "9876543216", 6000, "600", "60", "2025-11-02")
  ];
  
  fileManager.writeJSON(`customers/${lineId}/Friday.json`, fridayCustomers);
  
  fridayCustomers.forEach(c => {
    console.log(`  ✅ ${c.id}. ${c.name} - ₹${c.takenAmount} (${c.village})`);
  });
  
  // Add transactions for Friday customers
  // Customer 1: Overpaid (no pending)
  const fridayCust1Trans = [
    { id: (Date.now() + 4).toString(), amount: 9000, date: "2025-11-05", comment: "Full payment with extra", customerName: "Vikram Singh", createdAt: new Date().toISOString() }
  ];
  fileManager.writeJSON(`transactions/${lineId}/Friday/${fridayCustomers[0].internalId}.json`, fridayCust1Trans);
  console.log(`    💰 Paid: ₹9000 (Cleared with extra)`);
  
  // Customer 2: Partial payment (pending)
  const fridayCust2Trans = [
    { id: (Date.now() + 5).toString(), amount: 4000, date: "2025-10-28", comment: "First payment", customerName: "Anjali Reddy", createdAt: new Date().toISOString() }
  ];
  fileManager.writeJSON(`transactions/${lineId}/Friday/${fridayCustomers[1].internalId}.json`, fridayCust2Trans);
  console.log(`    💰 Paid: ₹4000 | Pending: ₹8000`);
  
  // Customer 3: No payment (full pending)
  fileManager.writeJSON(`transactions/${lineId}/Friday/${fridayCustomers[2].internalId}.json`, []);
  console.log(`    💰 Paid: ₹0 | Pending: ₹6000`);
  
  // Create deleted customers
  console.log('\n🗑️  Deleted Customers:');
  
  const deletedCustomers = [
    // Monday deleted customer (settled before deletion)
    {
      id: "5",
      internalId: `${Date.now() - 10000}_abc123def`,
      name: "Suresh Yadav",
      village: "Oldtown",
      phone: "9876543220",
      takenAmount: 4000,
      interest: "400",
      pc: "40",
      date: "2025-09-15",
      weeks: 12,
      profileImage: null,
      createdAt: "2025-09-15T10:00:00.000Z",
      updatedAt: "2025-10-20T10:00:00.000Z",
      originalTakenAmount: 4000,
      deletedDate: "2025-10-25",
      deletedFrom: "Monday",
      remainingAtDeletion: 0,
      deletionTimestamp: Date.now() - 86400000, // 1 day ago
      originalCustomerId: null,
      originalCustomerInternalId: null,
      isRestored: false
    },
    // Friday deleted customer (had pending amount at deletion)
    {
      id: "4",
      internalId: `${Date.now() - 20000}_xyz789ghi`,
      name: "Kavita Desai",
      village: "Newtown",
      phone: "9876543221",
      takenAmount: 5000,
      interest: "500",
      pc: "50",
      date: "2025-09-20",
      weeks: 12,
      profileImage: null,
      createdAt: "2025-09-20T10:00:00.000Z",
      updatedAt: "2025-10-15T10:00:00.000Z",
      originalTakenAmount: 5000,
      deletedDate: "2025-10-28",
      deletedFrom: "Friday",
      remainingAtDeletion: 2000, // Had ₹2000 pending
      deletionTimestamp: Date.now() - 172800000, // 2 days ago
      originalCustomerId: null,
      originalCustomerInternalId: null,
      isRestored: false
    }
  ];
  
  fileManager.writeJSON(`deleted_customers/${lineId}.json`, deletedCustomers);
  
  deletedCustomers.forEach(dc => {
    console.log(`  ✅ ${dc.id}. ${dc.name} (${dc.deletedFrom}) - Taken: ₹${dc.takenAmount} | Pending at deletion: ₹${dc.remainingAtDeletion}`);
  });
  
  // Add archived transactions for deleted customers
  const deletedCust1InternalId = deletedCustomers[0].internalId;
  const deletedCust1Timestamp = deletedCustomers[0].deletionTimestamp;
  const deletedCust1Trans = [
    { id: (Date.now() - 1000).toString(), amount: 4000, date: "2025-10-20", comment: "Full settlement", customerName: "Suresh Yadav", createdAt: "2025-10-20T10:00:00.000Z" }
  ];
  fileManager.writeJSON(`transactions_deleted/${lineId}/Monday/${deletedCust1InternalId}_${deletedCust1Timestamp}.json`, deletedCust1Trans);
  
  const deletedCust2InternalId = deletedCustomers[1].internalId;
  const deletedCust2Timestamp = deletedCustomers[1].deletionTimestamp;
  const deletedCust2Trans = [
    { id: (Date.now() - 2000).toString(), amount: 3000, date: "2025-10-10", comment: "Partial payment", customerName: "Kavita Desai", createdAt: "2025-10-10T10:00:00.000Z" }
  ];
  fileManager.writeJSON(`transactions_deleted/${lineId}/Friday/${deletedCust2InternalId}_${deletedCust2Timestamp}.json`, deletedCust2Trans);
  
  console.log('\n📊 Summary:');
  console.log('═══════════════════════════════════════════════════');
  console.log(`Lines: 1 (Main Finance Line)`);
  console.log(`Days: 2 (Monday, Friday)`);
  console.log(`Total Active Customers: 7`);
  console.log(`  - Monday: 4 customers`);
  console.log(`    • Cleared: 1 (Rajesh Kumar)`);
  console.log(`    • Pending: 3 (Priya, Amit, Sunita)`);
  console.log(`  - Friday: 3 customers`);
  console.log(`    • Cleared: 1 (Vikram Singh)`);
  console.log(`    • Pending: 2 (Anjali, Ramesh)`);
  console.log(`Total Deleted Customers: 2`);
  console.log(`  - Monday: 1 (Suresh - Settled)`);
  console.log(`  - Friday: 1 (Kavita - Had ₹2000 pending)`);
  console.log('═══════════════════════════════════════════════════');
  console.log('\n✅ Fresh data created successfully!');
  console.log(`\n📝 Line ID: ${lineId}`);
  console.log('   Use this Line ID to access the data in the frontend.\n');
}

// Run the seed
seedFreshData();
