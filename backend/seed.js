const bcrypt = require('bcryptjs');
const fileManager = require('./services/fileManager');

// Mock data from frontend
const mockUser = {
  username: 'admin',
  password: 'admin123',
  name: 'John Doe',
  email: 'johndoe@example.com',
  role: 'Super Admin'
};

const mockLines = [
  {
    id: '1',
    name: 'Main Line',
    type: 'Daily',
    days: ['Mon', 'Wed', 'Fri'],
    amount: 500000  // 5 lakhs BF
  },
  {
    id: '2',
    name: 'West Line',
    type: 'Weekly',
    days: ['Tue', 'Thu'],
    amount: 75000
  },
  {
    id: '3',
    name: 'East Line',
    type: 'Daily',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    amount: 150000
  }
];

const mockCustomers = [
  {
    id: 'C001',
    name: 'Rajesh Kumar',
    village: 'Greenfield',
    phone: '9876543210',
    takenAmount: 30000,
    interest: 10,
    pc: 5,
    date: '2025-01-05',
    weeks: 12
  },
  {
    id: 'C002',
    name: 'Priya Sharma',
    village: 'Riverside',
    phone: '9876543211',
    takenAmount: 25000,
    interest: 8,
    pc: 4,
    date: '2025-01-08',
    weeks: 10
  },
  {
    id: 'C003',
    name: 'Amit Patel',
    village: 'Hillside',
    phone: '9876543212',
    takenAmount: 40000,
    interest: 12,
    pc: 6,
    date: '2025-01-10',
    weeks: 14
  },
  {
    id: 'C004',
    name: 'Sunita Devi',
    village: 'Lakeview',
    phone: '9876543213',
    takenAmount: 20000,
    interest: 8,
    pc: 3,
    date: '2025-01-12',
    weeks: 10
  },
  {
    id: 'C005',
    name: 'Vikram Singh',
    village: 'Meadowlands',
    phone: '9876543214',
    takenAmount: 35000,
    interest: 10,
    pc: 5,
    date: '2025-01-15',
    weeks: 12
  },
  {
    id: 'C006',
    name: 'Anita Desai',
    village: 'Oakwood',
    phone: '9876543215',
    takenAmount: 15000,
    interest: 10,
    pc: 3,
    date: '2024-10-01',
    weeks: 12
  },
  {
    id: 'C007',
    name: 'Ramesh Reddy',
    village: 'Pinecrest',
    phone: '9876543216',
    takenAmount: 18000,
    interest: 9,
    pc: 3,
    date: '2024-09-15',
    weeks: 10
  },
  {
    id: 'C008',
    name: 'Kavita Mehta',
    village: 'Maple Grove',
    phone: '9876543217',
    takenAmount: 22000,
    interest: 11,
    pc: 4,
    date: '2024-10-10',
    weeks: 11
  },
  {
    id: 'C009',
    name: 'Deepak Gupta',
    village: 'Willowbrook',
    phone: '9876543218',
    takenAmount: 12000,
    interest: 8,
    pc: 2,
    date: '2024-11-01',
    weeks: 8
  },
  {
    id: 'C010',
    name: 'Neha Joshi',
    village: 'Cedar Valley',
    phone: '9876543219',
    takenAmount: 10000,
    interest: 7,
    pc: 2,
    date: '2024-11-10',
    weeks: 8
  }
];

const mockTransactions = {
  'C001': [
    { id: 't1', amount: 2500, date: '2025-01-12', comment: 'Week 1' },
    { id: 't2', amount: 2500, date: '2025-01-19', comment: 'Week 2' },
    { id: 't3', amount: 2500, date: '2025-01-26', comment: 'Week 3' }
  ],
  'C002': [
    { id: 't4', amount: 2500, date: '2025-01-15', comment: 'Week 1' },
    { id: 't5', amount: 2500, date: '2025-01-22', comment: 'Week 2' }
  ],
  'C003': [
    { id: 't6', amount: 2857, date: '2025-01-17', comment: 'Week 1' },
    { id: 't7', amount: 2857, date: '2025-01-24', comment: 'Week 2' }
  ],
  'C004': [
    { id: 't8', amount: 2000, date: '2025-01-19', comment: 'Week 1' },
    { id: 't9', amount: 2000, date: '2025-01-26', comment: 'Week 2' }
  ],
  'C005': [
    { id: 't10', amount: 2916, date: '2025-01-22', comment: 'Week 1' }
  ],
  'C006': [
    { id: 't11', amount: 5000, date: '2024-10-15', comment: '' },
    { id: 't12', amount: 3000, date: '2024-11-10', comment: '' }
  ],
  'C007': [
    { id: 't13', amount: 4000, date: '2024-10-01', comment: '' }
  ],
  'C008': [
    { id: 't14', amount: 6000, date: '2024-10-20', comment: '' },
    { id: 't15', amount: 5000, date: '2024-11-15', comment: '' }
  ],
  'C009': [
    { id: 't16', amount: 6000, date: '2024-11-15', comment: '' },
    { id: 't17', amount: 6000, date: '2024-12-01', comment: '' }
  ],
  'C010': [
    { id: 't18', amount: 5000, date: '2024-11-20', comment: '' },
    { id: 't19', amount: 5000, date: '2024-12-05', comment: '' }
  ]
};

async function seedData() {

  try {
    // 1. Create admin user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(mockUser.password, salt);
    
    const users = [{
      id: Date.now().toString(),
      username: mockUser.username,
      password: hashedPassword,
      name: mockUser.name,
      email: mockUser.email,
      role: mockUser.role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }];
    
    fileManager.writeJSON('users.json', users);

    // 2. Create lines
    const lines = mockLines.map(line => ({
      ...line,
      currentBF: line.amount,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    fileManager.writeJSON('lines.json', lines);

    // 3. Create days for Main Line (id: '1')
    const days = ['2025-01-15'];
    fileManager.writeJSON('days/1.json', days);

    // 4. Create customers for Main Line, day '2025-01-15'
    const customersWithTimestamp = mockCustomers.map(customer => ({
      ...customer,
      profileImage: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    fileManager.writeJSON('customers/1/2025-01-15.json', customersWithTimestamp);

    // 5. Create transactions for each customer
    let transactionCount = 0;
    Object.keys(mockTransactions).forEach(customerId => {
      const transactions = mockTransactions[customerId].map(trans => {
        const customer = mockCustomers.find(c => c.id === customerId);
        return {
          ...trans,
          customerName: customer ? customer.name : `Customer ${customerId}`,
          createdAt: new Date().toISOString()
        };
      });
      fileManager.writeJSON(`transactions/1/2025-01-15/${customerId}.json`, transactions);
      transactionCount += transactions.length;
    });


  } catch (error) {
    process.exit(1);
  }
}

// Run seeding
seedData();
