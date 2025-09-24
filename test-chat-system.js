// Test script to verify chat system functionality
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

async function testChatSystem() {
  console.log('🧪 Testing Chat System...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${BASE_URL}/api/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);

    // Test 2: Create a test user session
    console.log('\n2. Testing user authentication...');
    const testUserId = 'test-user-' + Date.now();
    
    // Test 3: Create conversation
    console.log('\n3. Testing conversation creation...');
    const conversationResponse = await fetch(`${BASE_URL}/api/chat/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUserId}`
      },
      body: JSON.stringify({
        title: 'Test Conversation',
        type: 'ai'
      })
    });

    if (!conversationResponse.ok) {
      const errorData = await conversationResponse.json();
      console.log('❌ Conversation creation failed:', errorData);
      return;
    }

    const conversation = await conversationResponse.json();
    console.log('✅ Conversation created:', conversation);

    // Test 4: Send a message
    console.log('\n4. Testing message sending...');
    const messageResponse = await fetch(`${BASE_URL}/api/chat/conversations/${conversation.id}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUserId}`
      },
      body: JSON.stringify({
        content: 'Hello, I need legal help with a contract issue.',
        role: 'user'
      })
    });

    if (!messageResponse.ok) {
      const errorData = await messageResponse.json();
      console.log('❌ Message sending failed:', errorData);
      return;
    }

    const messageData = await messageResponse.json();
    console.log('✅ Message sent and AI response received:', {
      userMessage: messageData.userMessage?.content?.substring(0, 50) + '...',
      aiResponse: messageData.assistantMessage?.content?.substring(0, 50) + '...'
    });

    // Test 5: Retrieve conversation messages
    console.log('\n5. Testing message retrieval...');
    const messagesResponse = await fetch(`${BASE_URL}/api/chat/conversations/${conversation.id}/messages`, {
      headers: {
        'Authorization': `Bearer ${testUserId}`
      }
    });

    if (!messagesResponse.ok) {
      const errorData = await messagesResponse.json();
      console.log('❌ Message retrieval failed:', errorData);
      return;
    }

    const messages = await messagesResponse.json();
    console.log('✅ Messages retrieved:', messages.length, 'messages');

    // Test 6: Test conversation isolation
    console.log('\n6. Testing conversation isolation...');
    const anotherUserId = 'test-user-2-' + Date.now();
    
    const isolationResponse = await fetch(`${BASE_URL}/api/chat/conversations/${conversation.id}/messages`, {
      headers: {
        'Authorization': `Bearer ${anotherUserId}`
      }
    });

    if (isolationResponse.status === 403) {
      console.log('✅ Conversation isolation working - access denied for different user');
    } else {
      console.log('❌ Conversation isolation failed - different user can access conversation');
    }

    console.log('\n🎉 All tests completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testChatSystem();
