#!/usr/bin/env node

/**
 * Data Recovery Script for Multiple Delete-Restore Cycles
 * 
 * This script fixes corrupted archived data where transactions were lost
 * during multiple delete-restore cycles due to archived files being cleared.
 * 
 * The issue: When a customer is restored, archived data is cleared, causing
 * data loss in subsequent delete-restore cycles.
 * 
 * The fix: This script reconstructs archived files by analyzing the deletion
 * chain and ensures all historical data is preserved in archived files.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'backend', 'data');

function readJSON(filePath) {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    if (fs.existsSync(fullPath)) {
      const data = fs.readFileSync(fullPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
  }
  return null;
}

function writeJSON(filePath, data) {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err.message);
    return false;
  }
}

function fixArchivedDataForLine(lineId) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Processing Line: ${lineId}`);
  console.log(`${'='.repeat(60)}\n`);

  const deletedCustomers = readJSON(`deleted_customers/${lineId}.json`) || [];
  
  if (deletedCustomers.length === 0) {
    console.log('No deleted customers found for this line.');
    return;
  }

  console.log(`Found ${deletedCustomers.length} deleted customer records\n`);

  // Group deleted customers by their ID to process restoration chains
  const customerChains = {};
  
  deletedCustomers.forEach(dc => {
    if (!customerChains[dc.id]) {
      customerChains[dc.id] = [];
    }
    customerChains[dc.id].push(dc);
  });

  // Process each customer's restoration chain
  Object.keys(customerChains).forEach(customerId => {
    const chain = customerChains[customerId];
    
    // Sort by deletion timestamp to get chronological order
    chain.sort((a, b) => a.deletionTimestamp - b.deletionTimestamp);
    
    console.log(`\n--- Customer ID: ${customerId} (${chain[0].name}) ---`);
    console.log(`Restoration chain depth: ${chain.length} deletions`);
    
    if (chain.length < 2) {
      console.log('  ℹ️  Only one deletion, no restoration chain to fix');
      return;
    }

    // Walk through the chain and reconstruct archived data
    for (let i = 0; i < chain.length; i++) {
      const deletion = chain[i];
      const day = deletion.deletedFrom;
      const internalId = deletion.internalId || deletion.id;
      
      console.log(`\n  Level ${i + 1}: internalId ${internalId}`);
      console.log(`    Deletion timestamp: ${deletion.deletionTimestamp}`);
      console.log(`    Was restored: ${deletion.isRestored ? 'YES' : 'NO'}`);
      
      if (!deletion.isRestored) {
        console.log('    ⏭️  Not restored, skipping');
        continue;
      }

      // Paths for this deletion's archived data
      const archivedPaths = {
        transactions: `transactions_deleted/${lineId}/${day}/${internalId}_${deletion.deletionTimestamp}.json`,
        chat: `chat_deleted/${lineId}/${day}/${internalId}_${deletion.deletionTimestamp}.json`,
        renewals: `renewals_deleted/${lineId}/${day}/${internalId}_${deletion.deletionTimestamp}.json`
      };

      // Collect ALL historical data up to this point
      const allHistoricalData = {
        transactions: [],
        chat: [],
        renewals: []
      };

      // Walk backwards through the chain to collect all data
      for (let j = 0; j <= i; j++) {
        const prevDeletion = chain[j];
        const prevInternalId = prevDeletion.internalId || prevDeletion.id;
        const prevDay = prevDeletion.deletedFrom;
        
        const prevArchivedPaths = {
          transactions: `transactions_deleted/${lineId}/${prevDay}/${prevInternalId}_${prevDeletion.deletionTimestamp}.json`,
          chat: `chat_deleted/${lineId}/${prevDay}/${prevInternalId}_${prevDeletion.deletionTimestamp}.json`,
          renewals: `renewals_deleted/${lineId}/${prevDay}/${prevInternalId}_${prevDeletion.deletionTimestamp}.json`
        };

        // Read archived data from this level
        const levelData = {
          transactions: readJSON(prevArchivedPaths.transactions) || [],
          chat: readJSON(prevArchivedPaths.chat) || [],
          renewals: readJSON(prevArchivedPaths.renewals) || []
        };

        // Add to historical data
        allHistoricalData.transactions.push(...levelData.transactions);
        allHistoricalData.chat.push(...levelData.chat);
        allHistoricalData.renewals.push(...levelData.renewals);
      }

      console.log(`    Collected historical data from ${i + 1} levels:`);
      console.log(`      Transactions: ${allHistoricalData.transactions.length}`);
      console.log(`      Chat: ${allHistoricalData.chat.length}`);
      console.log(`      Renewals: ${allHistoricalData.renewals.length}`);

      // Write the complete historical data to this level's archived files
      let updated = false;
      
      if (allHistoricalData.transactions.length > 0) {
        writeJSON(archivedPaths.transactions, allHistoricalData.transactions);
        console.log(`    ✅ Updated ${archivedPaths.transactions}`);
        updated = true;
      }
      
      if (allHistoricalData.chat.length > 0) {
        writeJSON(archivedPaths.chat, allHistoricalData.chat);
        console.log(`    ✅ Updated ${archivedPaths.chat}`);
        updated = true;
      }
      
      if (allHistoricalData.renewals.length > 0) {
        writeJSON(archivedPaths.renewals, allHistoricalData.renewals);
        console.log(`    ✅ Updated ${archivedPaths.renewals}`);
        updated = true;
      }
      
      if (!updated) {
        console.log(`    ℹ️  No data to update`);
      }
    }
  });
}

// Main execution
console.log('\n');
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║     DATA RECOVERY: Multiple Delete-Restore Fix            ║');
console.log('╚════════════════════════════════════════════════════════════╝');

// Get all line IDs
const linesFile = readJSON('lines.json');
if (!linesFile || !Array.isArray(linesFile)) {
  console.error('❌ Could not read lines.json');
  process.exit(1);
}

console.log(`\nFound ${linesFile.length} lines to process\n`);

linesFile.forEach(line => {
  fixArchivedDataForLine(line.id);
});

console.log('\n');
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║              Data Recovery Complete                        ║');
console.log('╚════════════════════════════════════════════════════════════╝');
console.log('\n');
console.log('Next steps:');
console.log('1. Restart backend: sudo supervisorctl restart backend');
console.log('2. Test by restoring a customer with multiple deletion history');
console.log('3. Verify all historical transactions are present');
console.log('\n');
