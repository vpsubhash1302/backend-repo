const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI environment variable is not set');

  await mongoose.connect(uri, {
    useNewUrlParser:    true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB Atlas');
};

module.exports = { connectDB };