const fileManager = require('./services/fileManager');

/**
 * Fix restoration bug where multiple deleted customers with same ID
 * were incorrectly marked as restored to the same customer
 */
function fixRestorationBug() {
  console.log('🔧 Starting restoration bug fix...\n');
  
  // Get all line directories
  const fs = require('fs');
  const path = require('path');
  const linesFile = './data/lines.json';
  
  if (!fs.existsSync(linesFile)) {
    console.log('❌ No lines.json found');
    return;
  }
  
  const lines = JSON.parse(fs.readFileSync(linesFile, 'utf8'));
  
  lines.forEach(line => {
    const lineId = line.id;
    console.log(`\n📂 Processing line: ${line.name} (${lineId})`);
    
    const deletedFile = `deleted_customers/${lineId}.json`;
    const deletedCustomers = fileManager.readJSON(deletedFile);
    
    if (!deletedCustomers || deletedCustomers.length === 0) {
      console.log('  ℹ️  No deleted customers');
      return;
    }
    
    // Group by id and deletedFrom
    const groups = {};
    deletedCustomers.forEach(dc => {
      const key = `${dc.id}_${dc.deletedFrom}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(dc);
    });
    
    let fixedCount = 0;
    let totalIssues = 0;
    
    // Check each group for issues
    Object.entries(groups).forEach(([key, customers]) => {
      if (customers.length <= 1) return;
      
      // Check if multiple are marked as restored
      const restoredOnes = customers.filter(c => c.isRestored);
      
      if (restoredOnes.length > 1) {
        console.log(`  ⚠️  Found ${restoredOnes.length} customers with ID "${customers[0].id}" marked as restored`);
        totalIssues++;
        
        // Check if they're pointing to the same restoredInternalId
        const uniqueRestoredIds = new Set(restoredOnes.map(c => c.restoredInternalId));
        
        if (uniqueRestoredIds.size === 1) {
          console.log(`     ❌ BUG CONFIRMED: All pointing to same restored customer`);
          
          // Find which one should actually be marked as restored
          // Get the active customer
          const day = customers[0].deletedFrom;
          const activeCustomers = fileManager.readJSON(`customers/${lineId}/${day}.json`) || [];
          const activeCustomer = activeCustomers.find(ac => ac.id === restoredOnes[0].restoredAs);
          
          if (activeCustomer) {
            console.log(`     🔍 Found active customer with internalId: ${activeCustomer.internalId}`);
            
            // Find which deleted customer actually corresponds to this restored one
            let correctOne = null;
            
            // Check if active customer has restoration metadata
            if (activeCustomer.restoredFromTimestamp) {
              correctOne = restoredOnes.find(ro => ro.deletionTimestamp === activeCustomer.restoredFromTimestamp);
            }
            
            if (!correctOne) {
              // Fallback: assume the most recently restored one is correct
              correctOne = restoredOnes.sort((a, b) => 
                new Date(b.restoredDate) - new Date(a.restoredDate)
              )[0];
            }
            
            console.log(`     ✅ Identified correct restoration: ${correctOne.name} (deleted at ${correctOne.deletionTimestamp})`);
            
            // Fix: Mark only the correct one as restored, others should be marked as NOT restored
            const updatedCustomers = deletedCustomers.map(dc => {
              if (dc.deletionTimestamp === correctOne.deletionTimestamp && 
                  dc.id === correctOne.id && 
                  dc.deletedFrom === correctOne.deletedFrom) {
                // This is the correct one - keep it as is
                return dc;
              } else if (restoredOnes.some(ro => 
                ro.deletionTimestamp === dc.deletionTimestamp && 
                ro.id === dc.id && 
                ro.deletedFrom === dc.deletedFrom
              )) {
                // This is one of the incorrectly marked ones - unmark it
                console.log(`     🔧 Unmarking: ${dc.name} (deleted at ${dc.deletionTimestamp})`);
                const { isRestored, restoredAs, restoredInternalId, restoredDate, isMigrated, ...rest } = dc;
                return {
                  ...rest,
                  restorationFixed: true,
                  restorationFixedDate: new Date().toISOString()
                };
              }
              return dc;
            });
            
            // Write back
            fileManager.writeJSON(deletedFile, updatedCustomers);
            fixedCount++;
            console.log(`     ✅ Fixed!`);
          } else {
            console.log(`     ⚠️  Could not find active customer - skipping`);
          }
        }
      }
    });
    
    if (totalIssues > 0) {
      console.log(`\n  ✅ Fixed ${fixedCount}/${totalIssues} issues in line ${line.name}`);
    } else {
      console.log(`  ✅ No issues found`);
    }
  });
  
  console.log('\n✅ Restoration bug fix complete!');
}

// Run the fix
fixRestorationBug();
