// Test script to directly test storage methods
import { DatabaseStorage } from './server/storage.js';

async function testStorage() {
  console.log('🧪 Testing Storage Methods...\n');

  try {
    const storage = new DatabaseStorage();
    
    // Test 1: Create conversation
    console.log('1. Creating conversation...');
    const conversation = await storage.createConversation({
      userId: 'test-user-123',
      title: 'Test Conversation',
      type: 'ai'
    });
    console.log('✅ Conversation created:', conversation);

    // Test 2: Get conversation back
    console.log('\n2. Retrieving conversation...');
    const retrievedConv = await storage.getConversation(conversation.id);
    console.log('✅ Conversation retrieved:', retrievedConv);

    // Test 3: Check if they match
    console.log('\n3. Comparing conversations...');
    console.log('Original userId:', conversation.userId);
    console.log('Retrieved userId:', retrievedConv?.userId);
    console.log('Match:', conversation.userId === retrievedConv?.userId);

  } catch (error) {
    console.error('❌ Storage test failed:', error);
  }
}

testStorage();
