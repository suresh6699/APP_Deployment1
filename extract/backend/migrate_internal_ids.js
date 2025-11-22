const fs = require('fs');
const path = require('path');
const Customer = require('./models/Customer');

// Migration script to add internalId to all existing customers

function getAllJsonFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      getAllJsonFiles(filePath, fileList);
    } else if (file.endsWith('.json')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

function migrateCustomerFile(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    const customers = JSON.parse(data);
    
    if (!Array.isArray(customers)) {
      console.log(`Skipping ${filePath} - not an array`);
      return { skipped: 1, migrated: 0 };
    }
    
    let migrated = 0;
    const updatedCustomers = customers.map(customer => {
      // If customer already has internalId, don't change it
      if (customer.internalId) {
        return customer;
      }
      
      // Generate internalId for legacy customer
      const customerWithInternalId = new Customer(customer);
      migrated++;
      console.log(`  Migrated customer ${customer.id || customer.name} - added internalId: ${customerWithInternalId.internalId}`);
      return customerWithInternalId.toJSON();
    });
    
    if (migrated > 0) {
      fs.writeFileSync(filePath, JSON.stringify(updatedCustomers, null, 2));
      console.log(`✅ Updated ${filePath} - migrated ${migrated} customers`);
    }
    
    return { skipped: 0, migrated };
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
    return { skipped: 0, migrated: 0, error: 1 };
  }
}

function migrateDeletedCustomers() {
  const deletedDir = path.join(__dirname, 'data', 'deleted_customers');
  
  if (!fs.existsSync(deletedDir)) {
    console.log('No deleted_customers directory found');
    return { migrated: 0 };
  }
  
  const files = fs.readdirSync(deletedDir);
  let totalMigrated = 0;
  
  files.forEach(file => {
    if (!file.endsWith('.json')) return;
    
    const filePath = path.join(deletedDir, file);
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const deletedCustomers = JSON.parse(data);
      
      if (!Array.isArray(deletedCustomers)) return;
      
      let migrated = 0;
      const updatedCustomers = deletedCustomers.map(customer => {
        if (customer.internalId) {
          return customer;
        }
        
        // For deleted customers, preserve their data but add internalId
        const internalId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        migrated++;
        console.log(`  Migrated deleted customer ${customer.id} - added internalId: ${internalId}`);
        return {
          ...customer,
          internalId
        };
      });
      
      if (migrated > 0) {
        fs.writeFileSync(filePath, JSON.stringify(updatedCustomers, null, 2));
        console.log(`✅ Updated ${filePath} - migrated ${migrated} deleted customers`);
        totalMigrated += migrated;
      }
    } catch (error) {
      console.error(`Error processing deleted customers ${file}:`, error.message);
    }
  });
  
  return { migrated: totalMigrated };
}

// Main migration
console.log('🔄 Starting internalId migration...\n');

const customersDir = path.join(__dirname, 'data', 'customers');

if (!fs.existsSync(customersDir)) {
  console.log('❌ No customers directory found!');
  process.exit(1);
}

console.log('📁 Migrating active customers...');
const customerFiles = getAllJsonFiles(customersDir);
let totalMigrated = 0;
let totalSkipped = 0;
let totalErrors = 0;

customerFiles.forEach(file => {
  const result = migrateCustomerFile(file);
  totalMigrated += result.migrated || 0;
  totalSkipped += result.skipped || 0;
  totalErrors += result.error || 0;
});

console.log('\n📁 Migrating deleted customers...');
const deletedResult = migrateDeletedCustomers();

console.log('\n✅ Migration complete!');
console.log(`   Active customers migrated: ${totalMigrated}`);
console.log(`   Deleted customers migrated: ${deletedResult.migrated}`);
console.log(`   Files skipped: ${totalSkipped}`);
console.log(`   Errors: ${totalErrors}`);
