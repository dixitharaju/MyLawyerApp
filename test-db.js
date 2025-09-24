// Test database connection
import { getDatabase } from './server/db.js';

async function testDatabase() {
  console.log('🧪 Testing Database Connection...\n');

  try {
    const db = await getDatabase();
    console.log('✅ Database connected successfully');
    
    // Test conversation collection
    const collection = db.collection('lega_conversations');
    console.log('✅ Collection accessed');
    
    // Count documents
    const count = await collection.countDocuments();
    console.log('📊 Total conversations in DB:', count);
    
    // Get all conversations
    const conversations = await collection.find({}).toArray();
    console.log('📋 All conversations:', conversations);

  } catch (error) {
    console.error('❌ Database test failed:', error);
  }
}

testDatabase();
