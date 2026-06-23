const midtransClient = require('midtrans-client');

// Create Snap API instance
let snap = new midtransClient.Snap({
  isProduction: false, // Set to true for production
  serverKey: process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-FMpsCcruuhQ_ma3-wcUF61Y7', // Replace with your server key
  clientKey: process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-_dIsE0KaMzEp6Tih' // Replace with your client key
});

module.exports = snap;