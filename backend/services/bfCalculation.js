const fileManager = require('./fileManager');

class BFCalculationService {
  /**
   * Calculate BF for a specific line
   * BF = InitialAmount - TotalNetGiven + TotalCollected - TotalNetRenewals + AccountNet
   * Where TotalNetGiven = Sum of (takenAmount - interest - pc) for ALL customers
   * And TotalNetRenewals = Sum of (takenAmount - interest - pc) for ALL renewals
   * Note: Interest and PC are SUBTRACTED from amounts given out (they represent profit/income)
   * When customer pays back, they pay the full takenAmount, creating profit
   * Both original loans AND renewals are counted as separate cash outflows
   */
  calculateBF(lineId) {
    try {
      // Get line's initial amount
      const lines = fileManager.readJSON('lines.json') || [];
      const line = lines.find(l => l.id === lineId);
      const initialAmount = line ? parseFloat(line.amount) || 0 : 0;

      // Calculate total NET given to ALL customers across ALL days (ACTIVE customers)
      // NET = takenAmount - interest - pc (actual cash going out)
      let totalNetGiven = 0;
      const days = fileManager.listFiles(`customers/${lineId}`);
      days.forEach(dayFile => {
        const customers = fileManager.readJSON(`customers/${lineId}/${dayFile}`) || [];
        customers.forEach(customer => {
          const takenAmount = parseFloat(customer.takenAmount) || 0;
          const interest = parseFloat(customer.interest) || 0;
          const pc = parseFloat(customer.pc) || 0;
          // NET cash given = takenAmount - interest - pc
          const netGiven = takenAmount - interest - pc;
          totalNetGiven += netGiven;
        });
      });

      // ALSO include DELETED customers' initial loans in totalNetGiven
      // This ensures that deleted customers' cash flows are still reflected in BF
      const deletedCustomers = fileManager.readJSON(`deleted_customers/${lineId}.json`) || [];
      deletedCustomers.forEach(delCustomer => {
        // For RESTORED customers: Count their ORIGINAL loan (the old loan before deletion)
        // For NON-RESTORED customers: Count their loan
        // This ensures all money given out is accounted for
        
        // Get the ORIGINAL taken amount (before any renewals)
        const originalTakenAmount = parseFloat(delCustomer.originalTakenAmount || delCustomer.takenAmount) || 0;
        const interest = parseFloat(delCustomer.interest) || 0;
        const pc = parseFloat(delCustomer.pc) || 0;
        
        // NET cash given = takenAmount - interest - pc
        const netGiven = originalTakenAmount - interest - pc;
        totalNetGiven += netGiven;
      });

      // Calculate total collected from customer transactions (ACTIVE customers)
      // Customers pay back the full takenAmount
      let totalCollected = 0;
      
      // Transactions
      const transDays = fileManager.listFiles(`transactions/${lineId}`);
      transDays.forEach(dayFolder => {
        const transFiles = fileManager.listFiles(`transactions/${lineId}/${dayFolder}`);
        transFiles.forEach(file => {
          const transactions = fileManager.readJSON(`transactions/${lineId}/${dayFolder}/${file}`) || [];
          transactions.forEach(trans => {
            totalCollected += parseFloat(trans.amount) || 0;
          });
        });
      });

      // Chat transactions
      const chatDays = fileManager.listFiles(`chat/${lineId}`);
      chatDays.forEach(dayFolder => {
        const chatFiles = fileManager.listFiles(`chat/${lineId}/${dayFolder}`);
        chatFiles.forEach(file => {
          const chats = fileManager.readJSON(`chat/${lineId}/${dayFolder}/${file}`) || [];
          chats.forEach(chat => {
            totalCollected += parseFloat(chat.amount) || 0;
          });
        });
      });

      // ALSO include DELETED customers' archived transactions in totalCollected
      // These represent actual cash received, regardless of restoration status
      deletedCustomers.forEach(delCustomer => {
        const day = delCustomer.deletedFrom;
        const timestamp = delCustomer.deletionTimestamp;
        
        // Load archived transactions - ALWAYS count them (money was received)
        const archivedTransactions = fileManager.readJSON(
          `transactions_deleted/${lineId}/${day}/${delCustomer.id}_${timestamp}.json`
        ) || [];
        archivedTransactions.forEach(trans => {
          totalCollected += parseFloat(trans.amount) || 0;
        });
        
        // Load archived chat transactions - ALWAYS count them (money was received)
        const archivedChat = fileManager.readJSON(
          `chat_deleted/${lineId}/${day}/${delCustomer.id}_${timestamp}.json`
        ) || [];
        archivedChat.forEach(chat => {
          totalCollected += parseFloat(chat.amount) || 0;
        });
      });

      // Calculate total NET renewals - Count ALL renewals (ACTIVE customers)
      // NET = takenAmount - interest - pc (actual cash going out for renewal)
      // Note: Each renewal represents an actual cash outflow
      let totalNetRenewals = 0;
      const renewalDayFolders = fileManager.listFiles(`renewals/${lineId}`);
      renewalDayFolders.forEach(dayFolder => {
        const renewalFiles = fileManager.listFiles(`renewals/${lineId}/${dayFolder}`);
        renewalFiles.forEach(file => {
          const renewals = fileManager.readJSON(`renewals/${lineId}/${dayFolder}/${file}`) || [];
          
          // Count ALL renewals (each represents actual cash out)
          renewals.forEach(renewal => {
            const takenAmount = parseFloat(renewal.takenAmount) || 0;
            const interest = parseFloat(renewal.interest) || 0;
            const pc = parseFloat(renewal.pc) || 0;
            // NET cash given = takenAmount - interest - pc
            const netRenewal = takenAmount - interest - pc;
            totalNetRenewals += netRenewal;
          });
        });
      });

      // ALSO include DELETED customers' archived renewals in totalNetRenewals
      // These represent actual cash outflows, regardless of restoration status
      deletedCustomers.forEach(delCustomer => {
        const day = delCustomer.deletedFrom;
        const timestamp = delCustomer.deletionTimestamp;
        
        // Load archived renewals - ALWAYS count them (money was given out)
        const archivedRenewals = fileManager.readJSON(
          `renewals_deleted/${lineId}/${day}/${delCustomer.id}_${timestamp}.json`
        ) || [];
        archivedRenewals.forEach(renewal => {
          const takenAmount = parseFloat(renewal.takenAmount) || 0;
          const interest = parseFloat(renewal.interest) || 0;
          const pc = parseFloat(renewal.pc) || 0;
          // NET cash given = takenAmount - interest - pc
          const netRenewal = takenAmount - interest - pc;
          totalNetRenewals += netRenewal;
        });
      });

      // Calculate net from Account transactions (credit - debit)
      let accountNet = 0;
      const accounts = fileManager.readJSON(`accounts/${lineId}.json`) || [];
      accounts.forEach(account => {
        const transactions = fileManager.readJSON(`account_transactions/${lineId}/${account.id}.json`) || [];
        transactions.forEach(trans => {
          accountNet += (parseFloat(trans.creditAmount) || 0) - (parseFloat(trans.debitAmount) || 0);
        });
      });

      // BF = Initial Amount - Total Net Given + Total Collected - Total Net Renewals + Account Net
      // NET Given/Renewals = takenAmount - interest - pc (actual cash out)
      // Total Collected = full payments received (actual cash in)
      // Only the LATEST renewal per customer is counted (old renewals were settled)
      const bfAmount = initialAmount - totalNetGiven + totalCollected - totalNetRenewals + accountNet;

      console.log('BF Calculation Debug:', {
        initialAmount,
        totalNetGiven,
        totalCollected,
        totalNetRenewals,
        accountNet,
        bfAmount
      });

      return {
        bfAmount,
        breakdown: {
          initialAmount,
          totalNetGiven,
          totalCollected,
          totalNetRenewals,
          accountNet
        }
      };
    } catch (error) {
      console.error('Error calculating BF:', error);
      throw error;
    }
  }

  /**
   * Update BF for a line (stores in line data)
   */
  updateBF(lineId) {
    const result = this.calculateBF(lineId);
    
    // Update line with new BF
    const lines = fileManager.readJSON('lines.json') || [];
    const updatedLines = lines.map(line => {
      if (line.id === lineId) {
        return { ...line, currentBF: result.bfAmount };
      }
      return line;
    });
    
    fileManager.writeJSON('lines.json', updatedLines);
    return result;
  }
}

module.exports = new BFCalculationService();
