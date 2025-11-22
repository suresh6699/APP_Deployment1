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
            return;
          }
          
          try {
            fs.renameSync(oldPath, newPath);
            migratedCount++;
          } catch (error) {
          }
        }
      });
    });
  });
  
  return migratedCount;
}

// Main migration

const customerMap = getAllCustomers();

if (customerMap.size === 0) {
  process.exit(1);
}

const transactionsMigrated = migrateFiles('transactions', customerMap);

const chatMigrated = migrateFiles('chat', customerMap);

const renewalsMigrated = migrateFiles('renewals', customerMap);

