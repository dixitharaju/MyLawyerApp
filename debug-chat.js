// Debug script to test chat system step by step
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

async function debugChat() {
  console.log('🔍 Debugging Chat System...\n');

  try {
    const testUserId = 'debug-user-' + Date.now();
    console.log('Test User ID:', testUserId);

    // Step 1: Create conversation
    console.log('\n1. Creating conversation...');
    const conversationResponse = await fetch(`${BASE_URL}/api/chat/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUserId}`
      },
      body: JSON.stringify({
        title: 'Debug Conversation',
        type: 'ai'
      })
    });

    if (!conversationResponse.ok) {
      const error = await conversationResponse.json();
      console.log('❌ Conversation creation failed:', error);
      return;
    }

    const conversation = await conversationResponse.json();
    console.log('✅ Conversation created:', conversation);

    // Step 2: Try to get the conversation back
    console.log('\n2. Retrieving conversation...');
    const getConvResponse = await fetch(`${BASE_URL}/api/chat/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUserId}`
      }
    });

    if (!getConvResponse.ok) {
      const error = await getConvResponse.json();
      console.log('❌ Get conversations failed:', error);
      return;
    }

    const conversations = await getConvResponse.json();
    console.log('✅ Conversations retrieved:', conversations);

    // Step 3: Try to send message
    console.log('\n3. Sending message...');
    const messageResponse = await fetch(`${BASE_URL}/api/chat/conversations/${conversation.id}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUserId}`
      },
      body: JSON.stringify({
        content: 'Test message',
        role: 'user'
      })
    });

    if (!messageResponse.ok) {
      const error = await messageResponse.json();
      console.log('❌ Message sending failed:', error);
    } else {
      const messageData = await messageResponse.json();
      console.log('✅ Message sent successfully:', messageData);
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugChat();
