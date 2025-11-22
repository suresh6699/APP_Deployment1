const fs = require('fs');
const path = require('path');

// Migration script to rename transaction/chat/renewals files from {id}.json to {internalId}.json

function getAllCustomers() {
  const customersDir = path.join(__dirname, 'data', 'customers');
  const customerMap = new Map(); // Map of lineId/day/id -> internalId
  
  function scanDir(dir, lineId = null) {
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const itemPath = path.join(dir, item);
      const stat = fs.statSync(itemPath);
      
      if (stat.isDirectory()) {
        if (!lineId) {
          // First level - this is the lineId
          scanDir(itemPath, item);
        }
      } else if (item.endsWith('.json') && lineId) {
        // This is a customer file (e.g., monday.json, 2025-01-15.json)
        const day = item.replace('.json', '');
        
        try {
          const customers = JSON.parse(fs.readFileSync(itemPath, 'utf8'));
          if (Array.isArray(customers)) {
            customers.forEach(customer => {
              if (customer.id && customer.internalId) {
                const key = `${lineId}/${day}/${customer.id}`;
                customerMap.set(key, {
                  internalId: customer.internalId,
                  lineId,
                  day,
                  id: customer.id,
                  name: customer.name
                });
              }
            });
          }
        } catch (error) {
          console.error(`Error reading ${itemPath}:`, error.message);
        }
      }
    });
  }
  
  if (fs.existsSync(customersDir)) {
    scanDir(customersDir);
  }
  
  return customerMap;
}

function migrateFiles(dataType, customerMap) {
  const dataDir = path.join(__dirname, 'data', dataType);
  
  if (!fs.existsSync(dataDir)) {
    console.log(`No ${dataType} directory found`);
    return 0;
  }
  
  let migratedCount = 0;
  
  // Scan through lineId directories
  fs.readdirSync(dataDir).forEach(lineId => {
    const lineDir = path.join(dataDir, lineId);
    const stat = fs.statSync(lineDir);
    
    if (!stat.isDirectory()) return;
    
    // Scan through day directories
    fs.readdirSync(lineDir).forEach(day => {
      const dayDir = path.join(lineDir, day);
      const dayStat = fs.statSync(dayDir);
      
      if (!dayStat.isDirectory()) return;
      
      // Scan through customer files
      fs.readdirSync(dayDir).forEach(file => {
        if (!file.endsWith('.json')) return;
        
        const customerId = file.replace('.json', '');
        const key = `${lineId}/${day}/${customerId}`;
        
        // Check if this is a file that needs to be migrated
        const customerInfo = customerMap.get(key);
        
        if (customerInfo && customerInfo.internalId !== customerId) {
          // This file needs to be renamed
          const oldPath = path.join(dayDir, file);
          const newPath = path.join(dayDir, `${customerInfo.internalId}.json`);
          
          // Check if new file already exists
          if (fs.existsSync(newPath)) {
            console.log(`⚠️  ${newPath} already exists, skipping ${oldPath}`);
            return;
          }
          
          try {
            fs.renameSync(oldPath, newPath);
            console.log(`✅ Renamed: ${dataType}/${lineId}/${day}/${customerId}.json -> ${customerInfo.internalId}.json (${customerInfo.name})`);
            migratedCount++;
          } catch (error) {
            console.error(`❌ Error renaming ${oldPath}:`, error.message);
          }
        }
      });
    });
  });
  
  return migratedCount;
}

// Main migration
console.log('🔄 Starting transaction files migration...\n');
console.log('📋 Step 1: Loading all customers with internalId...');

const customerMap = getAllCustomers();
console.log(`   Found ${customerMap.size} customers with internalId\n`);

if (customerMap.size === 0) {
  console.log('❌ No customers found! Please run migrate_internal_ids.js first.');
  process.exit(1);
}

console.log('📁 Step 2: Migrating transaction files...');
const transactionsMigrated = migrateFiles('transactions', customerMap);

console.log('\n📁 Step 3: Migrating chat files...');
const chatMigrated = migrateFiles('chat', customerMap);

console.log('\n📁 Step 4: Migrating renewal files...');
const renewalsMigrated = migrateFiles('renewals', customerMap);

console.log('\n✅ Migration complete!');
console.log(`   Transactions migrated: ${transactionsMigrated}`);
console.log(`   Chat files migrated: ${chatMigrated}`);
console.log(`   Renewal files migrated: ${renewalsMigrated}`);
console.log(`   Total files migrated: ${transactionsMigrated + chatMigrated + renewalsMigrated}`);
