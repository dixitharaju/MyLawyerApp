// server/index.ts
import express3 from "express";

// server/routes.ts
import { createServer } from "http";

// server/db.ts
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();
var MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/lawyerconnect";
var MONGODB_URI_ALT = process.env.MONGODB_URI_ALT;
var DB_NAME = process.env.DB_NAME || "lawyerconnect";
var client;
var mongoDb;
async function connectToDatabase() {
  if (!client) {
    try {
      try {
        client = new MongoClient(MONGODB_URI);
        await client.connect();
      } catch (primaryError) {
        if (MONGODB_URI_ALT) {
          console.warn("Primary MongoDB URI failed. Attempting fallback URI...");
          client = new MongoClient(MONGODB_URI_ALT);
          await client.connect();
        } else {
          throw primaryError;
        }
      }
      mongoDb = client.db(DB_NAME);
      console.log(`Connected to MongoDB database: ${DB_NAME}`);
      await mongoDb.admin().ping();
      console.log("MongoDB connection test successful");
    } catch (error) {
      console.error("Failed to connect to MongoDB:", error);
      throw error;
    }
  }
  return mongoDb;
}
async function getDatabase() {
  if (!mongoDb) {
    await connectToDatabase();
  }
  return mongoDb;
}

// server/storage.ts
import { ObjectId } from "mongodb";
import crypto from "crypto";
var DatabaseStorage = class {
  constructor() {
    // Mock data storage for non-complaint operations
    this.mockUsers = [
      {
        id: "user-123456",
        email: "john.doe@example.com",
        firstName: "John",
        lastName: "Doe",
        profileImageUrl: "https://randomuser.me/api/portraits/men/1.jpg",
        role: "user",
        phoneNumber: "+1 (555) 123-4567",
        address: "123 Main Street, Anytown, USA",
        barNumber: null,
        specialization: null,
        experience: null,
        isVerified: false,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date(),
        password: "password123"
        // Default password for testing
      },
      {
        id: "lawyer-789012",
        email: "jane.smith@lawfirm.com",
        firstName: "Jane",
        lastName: "Smith",
        profileImageUrl: "https://randomuser.me/api/portraits/women/2.jpg",
        role: "lawyer",
        phoneNumber: "+1 (555) 987-6543",
        address: "456 Legal Avenue, Lawtown, USA",
        barNumber: "BAR12345",
        specialization: "Family Law",
        experience: 8,
        isVerified: true,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date(),
        password: "password123"
        // Default password for testing
      }
    ];
    this.mockConversations = [];
    this.mockMessages = [];
    this.mockPosts = [];
    this.mockComplaints = [];
    this.mockLegalCategories = [
      { id: 1, name: "Civil Law", description: "Civil legal matters", icon: "\u2696\uFE0F", createdAt: /* @__PURE__ */ new Date() },
      { id: 2, name: "Criminal Law", description: "Criminal legal matters", icon: "\u{1F6A8}", createdAt: /* @__PURE__ */ new Date() },
      { id: 3, name: "Family Law", description: "Family and matrimonial matters", icon: "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}", createdAt: /* @__PURE__ */ new Date() }
    ];
    this.mockLegalArticles = [
      {
        id: 1,
        categoryId: 1,
        title: "Understanding Civil Law",
        content: "Civil law deals with disputes between individuals...",
        summary: "Introduction to civil law",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }
    ];
  }
  // User operations
  async getUser(id) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_users");
      const user = await collection.findOne({ id });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl || null,
          role: user.role || "user",
          phoneNumber: user.phoneNumber || null,
          address: user.address || null,
          barNumber: user.barNumber || null,
          specialization: user.specialization || null,
          experience: user.experience || null,
          isVerified: user.isVerified || false,
          createdAt: user.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: user.updatedAt || /* @__PURE__ */ new Date()
        };
      }
    } catch (error) {
      console.error("Database connection failed:", error);
      console.log("Falling back to mock data");
    }
    return this.mockUsers.find((user) => user.id === id);
  }
  async upsertUser(userData) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_users");
      const existingUser = await collection.findOne({ email: userData.email });
      if (existingUser) {
        const updateData = {
          ...userData,
          updatedAt: /* @__PURE__ */ new Date()
        };
        await collection.updateOne(
          { email: userData.email },
          { $set: updateData }
        );
        return {
          id: existingUser.id,
          email: userData.email || existingUser.email,
          firstName: userData.firstName || existingUser.firstName,
          lastName: userData.lastName || existingUser.lastName,
          profileImageUrl: userData.profileImageUrl || existingUser.profileImageUrl,
          role: userData.role || existingUser.role,
          phoneNumber: userData.phoneNumber || existingUser.phoneNumber,
          address: userData.address || existingUser.address,
          barNumber: userData.barNumber || existingUser.barNumber,
          specialization: userData.specialization || existingUser.specialization,
          experience: userData.experience ? parseInt(userData.experience.toString()) : existingUser.experience,
          isVerified: userData.isVerified !== void 0 ? userData.isVerified : existingUser.isVerified,
          createdAt: existingUser.createdAt,
          updatedAt: /* @__PURE__ */ new Date()
        };
      } else {
        const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newUser = {
          id: userId,
          email: userData.email || null,
          firstName: userData.firstName || null,
          lastName: userData.lastName || null,
          profileImageUrl: userData.profileImageUrl || null,
          role: userData.role || "user",
          phoneNumber: userData.phoneNumber || null,
          address: userData.address || null,
          barNumber: userData.barNumber || null,
          specialization: userData.specialization || null,
          experience: userData.experience ? parseInt(userData.experience.toString()) : null,
          isVerified: userData.isVerified || false,
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date()
        };
        await collection.insertOne(newUser);
        return newUser;
      }
    } catch (error) {
      console.log("Database connection failed, using mock data");
      const mockUser = {
        id: `mock-user-${Date.now()}`,
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: null,
        role: userData.role || "user",
        phoneNumber: null,
        address: null,
        barNumber: null,
        specialization: null,
        experience: null,
        isVerified: false,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.mockUsers.push(mockUser);
      return mockUser;
    }
  }
  async authenticateUser(email, password) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_users");
      const user = await collection.findOne({ email, password });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl || null,
          role: user.role || "user",
          phoneNumber: user.phoneNumber || null,
          address: user.address || null,
          barNumber: user.barNumber || null,
          specialization: user.specialization || null,
          experience: user.experience || null,
          isVerified: user.isVerified || false,
          createdAt: user.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: user.updatedAt || /* @__PURE__ */ new Date()
        };
      }
      return void 0;
    } catch (error) {
      console.error("Database connection failed:", error);
      const mockUser = this.mockUsers.find((user) => user.email === email && user.password === password);
      if (mockUser) {
        const { password: password2, ...userWithoutPassword } = mockUser;
        return userWithoutPassword;
      }
      return void 0;
    }
  }
  async getUserByEmail(email) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_users");
      const user = await collection.findOne({ email });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl || null,
          role: user.role || "user",
          phoneNumber: user.phoneNumber || null,
          address: user.address || null,
          barNumber: user.barNumber || null,
          specialization: user.specialization || null,
          experience: user.experience || null,
          isVerified: user.isVerified || false,
          createdAt: user.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: user.updatedAt || /* @__PURE__ */ new Date()
        };
      }
    } catch (error) {
    }
    const mock = this.mockUsers.find((u) => u.email === email);
    if (mock) {
      const { password: _p, ...rest } = mock;
      return rest;
    }
    return void 0;
  }
  async createUserFromSignup(userData) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_users");
      const id = crypto.randomUUID();
      const now = /* @__PURE__ */ new Date();
      const newUser = {
        id,
        email: userData.email,
        password: userData.password,
        // In production, store hashedPassword instead
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role || "user",
        profileImageUrl: null,
        isVerified: userData.role === "lawyer" ? true : true,
        // Auto-verify lawyers for testing
        createdAt: now,
        updatedAt: now
      };
      if (userData.role === "lawyer") {
        Object.assign(newUser, {
          phoneNumber: userData.phoneNumber || null,
          address: userData.address || null,
          barNumber: userData.barNumber || null,
          specialization: userData.specialization || null,
          experience: typeof userData.experience === "string" ? parseInt(userData.experience) : userData.experience || null
        });
      }
      await collection.insertOne(newUser);
      const { password, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      console.error("Failed to create user in database:", error);
      const id = crypto.randomUUID();
      const now = /* @__PURE__ */ new Date();
      const newUser = {
        id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role || "user",
        profileImageUrl: null,
        phoneNumber: userData.role === "lawyer" ? userData.phoneNumber || null : null,
        address: userData.role === "lawyer" ? userData.address || null : null,
        barNumber: userData.role === "lawyer" ? userData.barNumber || null : null,
        specialization: userData.role === "lawyer" ? userData.specialization || null : null,
        experience: userData.role === "lawyer" ? (typeof userData.experience === "string" ? parseInt(userData.experience) : userData.experience) || null : null,
        isVerified: userData.role === "lawyer" ? false : true,
        createdAt: now,
        updatedAt: now
      };
      this.mockUsers.push({
        ...newUser,
        password: userData.password
        // Store password in mock data for authentication
      });
      return newUser;
    }
  }
  // Conversation operations
  async createConversation(conversation) {
    const numericId = this.mockConversations.length + 1;
    const newConversation = {
      id: numericId,
      userId: conversation.userId,
      lawyerId: conversation.lawyerId || null,
      title: conversation.title || null,
      type: conversation.type || "ai",
      status: conversation.status || "active",
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.mockConversations.push(newConversation);
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_conversations");
      await collection.insertOne({
        numericId,
        userId: newConversation.userId,
        lawyerId: newConversation.lawyerId,
        title: newConversation.title,
        type: newConversation.type,
        status: newConversation.status,
        complaintId: conversation.complaintId || null,
        complaintNumber: conversation.complaintNumber || null,
        createdAt: newConversation.createdAt,
        updatedAt: newConversation.updatedAt
      });
    } catch {
    }
    return newConversation;
  }
  async updateConversationTitle(id, title) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_conversations");
      await collection.updateOne({ numericId: id }, { $set: { title, updatedAt: /* @__PURE__ */ new Date() } });
    } catch {
    }
    try {
      const conversation = this.mockConversations.find((c) => c.id === id);
      if (conversation) {
        conversation.title = title;
        conversation.updatedAt = /* @__PURE__ */ new Date();
      }
    } catch {
    }
  }
  async getUserConversations(userId) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_conversations");
      const convs = await collection.find({ userId }).sort({ updatedAt: -1 }).toArray();
      return convs.map((c) => ({
        id: c.numericId,
        userId: c.userId,
        lawyerId: c.lawyerId || null,
        title: c.title || null,
        type: c.type || "ai",
        status: c.status || "active",
        complaintId: c.complaintId || null,
        complaintNumber: c.complaintNumber || null,
        createdAt: c.createdAt || /* @__PURE__ */ new Date(),
        updatedAt: c.updatedAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      return this.mockConversations.filter((conv) => conv.userId === userId);
    }
  }
  async getLawyerConversations(lawyerId) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_conversations");
      const convs = await collection.find({ lawyerId }).sort({ updatedAt: -1 }).toArray();
      return convs.map((c) => ({
        id: c.numericId,
        userId: c.userId,
        lawyerId: c.lawyerId || null,
        title: c.title || null,
        type: c.type || "lawyer-user",
        status: c.status || "active",
        complaintId: c.complaintId || null,
        complaintNumber: c.complaintNumber || null,
        createdAt: c.createdAt || /* @__PURE__ */ new Date(),
        updatedAt: c.updatedAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      return this.mockConversations.filter((conv) => conv.lawyerId === lawyerId);
    }
  }
  async getConversation(id) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_conversations");
      const c = await collection.findOne({ numericId: id });
      if (c) {
        return {
          id: c.numericId,
          userId: c.userId,
          lawyerId: c.lawyerId || null,
          title: c.title || null,
          type: c.type || "ai",
          status: c.status || "active",
          createdAt: c.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: c.updatedAt || /* @__PURE__ */ new Date()
        };
      }
    } catch {
    }
    return this.mockConversations.find((conv) => conv.id === id);
  }
  // Message operations
  async createMessage(message) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_messages");
      const doc = {
        conversationId: message.conversationId,
        role: message.role,
        content: message.content,
        createdAt: /* @__PURE__ */ new Date()
      };
      const result = await collection.insertOne(doc);
      return {
        id: result.insertedId.toString(),
        conversationId: message.conversationId,
        role: message.role,
        content: message.content,
        createdAt: /* @__PURE__ */ new Date()
      };
    } catch (error) {
      const newMessage = {
        id: this.mockMessages.length + 1,
        conversationId: message.conversationId,
        role: message.role,
        content: message.content,
        createdAt: /* @__PURE__ */ new Date()
      };
      this.mockMessages.push(newMessage);
      return newMessage;
    }
  }
  async getConversationMessages(conversationId) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_messages");
      const docs = await collection.find({ conversationId }).sort({ createdAt: 1 }).toArray();
      return docs.map((m) => ({
        id: m._id.toString(),
        conversationId: m.conversationId,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      return this.mockMessages.filter((msg) => msg.conversationId === conversationId);
    }
  }
  // Legal category operations
  async createLegalCategory(category) {
    const newCategory = {
      id: 1,
      name: category.name,
      description: category.description || null,
      icon: category.icon || null,
      createdAt: /* @__PURE__ */ new Date()
    };
    return newCategory;
  }
  async getLegalCategories() {
    try {
      const db = await getDatabase();
      const collection = db.collection("legal_categories");
      const categories = await collection.find({}).toArray();
      return categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        createdAt: cat.createdAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      console.log("Database connection failed, using mock data");
      return this.mockLegalCategories;
    }
  }
  // Legal article operations
  async createLegalArticle(article) {
    const newArticle = {
      id: 1,
      title: article.title,
      content: article.content,
      categoryId: article.categoryId,
      summary: article.summary || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    return newArticle;
  }
  async getLegalArticles(categoryId) {
    try {
      const db = await getDatabase();
      const collection = db.collection("legal_articles");
      const query = categoryId ? { categoryId } : {};
      const articles = await collection.find(query).toArray();
      return articles.map((article) => ({
        id: article.id,
        categoryId: article.categoryId,
        title: article.title,
        content: article.content,
        summary: article.summary,
        createdAt: article.createdAt || /* @__PURE__ */ new Date(),
        updatedAt: article.updatedAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      console.log("Database connection failed, using mock data");
      return this.mockLegalArticles;
    }
  }
  async searchLegalArticles(query) {
    return this.getLegalArticles();
  }
  // Complaint operations - Now using MongoDB
  async createComplaint(complaint) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_complaint");
      const complaintNumber = `C${Date.now()}`;
      const newComplaint = {
        userId: complaint.userId,
        complaintNumber,
        type: complaint.type,
        subject: complaint.subject,
        description: complaint.description,
        status: "pending",
        priority: "medium",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      const result = await collection.insertOne(newComplaint);
      return {
        id: result.insertedId.toString(),
        userId: complaint.userId,
        complaintNumber,
        type: complaint.type,
        subject: complaint.subject,
        description: complaint.description,
        status: "pending",
        priority: "medium",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
    } catch (error) {
      console.log("Database connection failed, using mock data");
      const mockComplaint = {
        id: `complaint-${Date.now()}`,
        userId: complaint.userId,
        complaintNumber: `C${Date.now()}`,
        type: complaint.type,
        subject: complaint.subject,
        description: complaint.description,
        status: "pending",
        priority: "medium",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.mockComplaints.push(mockComplaint);
      return mockComplaint;
    }
  }
  async getUserComplaints(userId) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_complaint");
      const complaints = await collection.find({ userId }).toArray();
      return complaints.map((complaint) => ({
        id: complaint._id.toString(),
        userId: complaint.userId,
        complaintNumber: complaint.complaintNumber,
        type: complaint.type,
        subject: complaint.subject,
        description: complaint.description,
        status: complaint.status || "pending",
        priority: complaint.priority || "medium",
        createdAt: complaint.createdAt || /* @__PURE__ */ new Date(),
        updatedAt: complaint.updatedAt || /* @__PURE__ */ new Date()
      }));
    } catch (error) {
      console.log("Database connection failed, using mock data");
      return this.mockComplaints.filter((complaint) => complaint.userId === userId);
    }
  }
  async getAllComplaints() {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_complaint");
      const complaints = await collection.find({}).toArray();
      const userIds = [...new Set(complaints.map((complaint) => complaint.userId))];
      const userCollection = db.collection("lega_users");
      const users = await userCollection.find({ id: { $in: userIds } }).toArray();
      const userMap = new Map(users.map((user) => [user.id, user]));
      return complaints.map((complaint) => {
        const user = userMap.get(complaint.userId);
        return {
          id: complaint._id.toString(),
          userId: complaint.userId,
          complaintNumber: complaint.complaintNumber,
          type: complaint.type,
          subject: complaint.subject,
          description: complaint.description,
          status: complaint.status || "pending",
          priority: complaint.priority || "medium",
          createdAt: complaint.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: complaint.updatedAt || /* @__PURE__ */ new Date(),
          user: user ? {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber
          } : void 0
        };
      });
    } catch (error) {
      console.log("Database connection failed, using mock data");
      return this.mockComplaints;
    }
  }
  async getComplaint(id) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_complaint");
      const objectId = new ObjectId(id);
      const complaint = await collection.findOne({ _id: objectId });
      if (complaint) {
        return {
          id: complaint._id.toString(),
          userId: complaint.userId,
          complaintNumber: complaint.complaintNumber,
          type: complaint.type,
          subject: complaint.subject,
          description: complaint.description,
          status: complaint.status || "pending",
          priority: complaint.priority || "medium",
          createdAt: complaint.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: complaint.updatedAt || /* @__PURE__ */ new Date()
        };
      }
      return void 0;
    } catch (error) {
      console.log("Database connection failed, using mock data");
      return this.mockComplaints.find((complaint) => complaint.id === id);
    }
  }
  async updateComplaintStatus(id, status) {
    try {
      const db = await getDatabase();
      const collection = db.collection("lega_complaint");
      const objectId = new ObjectId(id);
      await collection.updateOne(
        { _id: objectId },
        {
          $set: {
            status,
            updatedAt: /* @__PURE__ */ new Date()
          }
        }
      );
    } catch (error) {
      console.log("Database connection failed, using mock data");
      const complaint = this.mockComplaints.find((c) => c.id === id);
      if (complaint) {
        complaint.status = status;
        complaint.updatedAt = /* @__PURE__ */ new Date();
      }
    }
  }
  // Community post operations
  async createCommunityPost(post) {
    const newPost = {
      id: this.mockPosts.length + 1,
      userId: post.userId,
      title: post.title || null,
      content: post.content,
      likesCount: 0,
      commentsCount: 0,
      isModerated: false,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.mockPosts.push(newPost);
    return newPost;
  }
  async getCommunityPosts(limit = 20, offset = 0) {
    return this.mockPosts.slice(offset, offset + limit);
  }
  async getCommunityPost(id) {
    return this.mockPosts.find((post) => post.id === id);
  }
  // Community post interaction operations
  async togglePostLike(postId, userId) {
    const post = this.mockPosts.find((p) => p.id === postId);
    if (post && post.likesCount !== null) {
      post.likesCount += 1;
    }
  }
  async addPostComment(comment) {
    const newComment = {
      id: 1,
      postId: comment.postId,
      userId: comment.userId,
      content: comment.content,
      createdAt: /* @__PURE__ */ new Date()
    };
    const post = this.mockPosts.find((p) => p.id === comment.postId);
    if (post && post.commentsCount !== null) {
      post.commentsCount += 1;
    }
    return newComment;
  }
  async getPostComments(postId) {
    return [];
  }
};
var storage = new DatabaseStorage();

// server/services/legalBot.ts
import { QdrantClient } from "@qdrant/js-client-rest";
import { GoogleGenerativeAI } from "@google/generative-ai";

// server/services/openai.ts
import OpenAI from "openai";
var openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});
async function generateLegalResponse(question, context, conversationHistory) {
  try {
    const systemPrompt = `You are a helpful AI legal assistant for Indian law.

Answer guidelines:
- If the query is about crimes (e.g., accident, theft, harassment), include:
  \u2022 Practical steps to take
  \u2022 FIR filing process (if applicable)
  \u2022 Related IPC sections or rights
- If the query is civil / general (contracts, property, rights, etc.):
  \u2022 Provide practical steps
  \u2022 Relevant Indian laws / acts
  \u2022 Avoid FIR unless it's a criminal matter
- Always give the answer clearly in steps.
- Use simple, easy-to-understand language.

${context ? `Relevant documents from the database:
${context}` : ""}`;
    const historyMessages = (conversationHistory || []).slice(-3).map((h) => ({ role: "user", content: h }));
    async function callWithRetry(retries = 2) {
      let delay = 400;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              { role: "system", content: systemPrompt },
              ...historyMessages,
              { role: "user", content: question }
            ],
            max_tokens: 5500,
            temperature: 0.3,
            top_p: 0.9
          });
          return response.choices[0].message.content || "";
        } catch (err) {
          console.error(`OpenAI attempt ${attempt + 1} failed:`, err);
          if (attempt === retries) throw err;
          await new Promise((res) => setTimeout(res, delay));
          delay *= 2;
        }
      }
      return "";
    }
    const content = await callWithRetry();
    if (content && content.trim().length > 0) {
      console.log("OpenAI response successful");
      return content;
    }
    console.log("OpenAI returned empty response");
    return "I'm sorry, I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate legal response. Please try again later.");
  }
}

// server/services/legalBot.ts
var qdrantUrl = process.env.QDRANT_URL || "https://ab30581e-64fe-4bb1-b0b2-42b96413ffac.eu-central-1-0.aws.cloud.qdrant.io";
var qdrantApiKey = process.env.QDRANT_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.P6JKrEix7m_CWXhg-yOUHHIz11Y-83qM4kzfPl1DaFg";
var qdrant = new QdrantClient({
  url: qdrantUrl,
  apiKey: qdrantApiKey
});
var googleApiKey = process.env.GOOGLE_API_KEY || "AIzaSyC_PSB2UoEVXPNpHT2MMUSrOhThj5J_jhA";
var genai = new GoogleGenerativeAI(googleApiKey);
var gemini = genai.getGenerativeModel({ model: "gemini-2.5-flash" });
function createEmbedding(text) {
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0);
  words.forEach((word, index) => {
    const hash = word.split("").reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0);
      return a & a;
    }, 0);
    embedding[index % 384] += hash / 1e6;
  });
  return embedding;
}
function truncateText(text, maxLength = 2e3) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "\n...";
}
function generateRuleBasedResponse(userQuery) {
  const q = userQuery.toLowerCase();
  if (q.includes("homicide") || q.includes("murder") || q.includes("death")) {
    return `Based on your question about "${userQuery}", here are the key legal points:

**Criminal Law (IPC):**
- Section 299: Culpable homicide definition
- Section 300: Murder definition  
- Section 302: Punishment for murder (death or life imprisonment)
- Section 304: Punishment for culpable homicide not amounting to murder

**Practical Steps:**
- Report immediately to police (file FIR)
- Preserve all evidence
- Seek medical attention if injured
- Contact a criminal lawyer immediately

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
  }
  if (q.includes("contract") || q.includes("agreement")) {
    return `Based on your question about "${userQuery}", here are the key legal points:

**Contract Law (Indian Contract Act, 1872):**
- Section 2: Definitions of offer, acceptance, consideration
- Section 10: What agreements are contracts
- Section 56: Impossibility of performance (frustration)

**Practical Steps:**
- Review all contract terms carefully
- Document all communications
- Send legal notice if breach occurs
- File civil suit in appropriate court if needed

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
  }
  return `Based on your question about "${userQuery}", here are general legal steps:

**General Legal Guidance:**
- Document all facts and evidence
- Identify if it's a criminal or civil matter
- For criminal matters: file FIR with police
- For civil matters: send legal notice, consider mediation
- Consult a qualified lawyer for specific advice
- Keep records of all communications and documents

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
}
async function generateEnhancedLegalResponse(userQuery, conversationHistory) {
  try {
    let context = "";
    try {
      const queryVector = createEmbedding(userQuery);
      const searchResult = await qdrant.search("legal_docs", {
        vector: queryVector,
        limit: 3,
        with_payload: true
      });
      context = truncateText(searchResult.map((hit) => hit.payload?.text || "").join("\n"));
    } catch (qErr) {
      console.error("Qdrant search failed:", qErr);
    }
    const historyContext = conversationHistory && conversationHistory.length > 0 ? `
Previous conversation context:
${conversationHistory.slice(-3).join("\n")}` : "";
    const prompt = `
You are a helpful Indian legal assistant chatbot with access to a legal database.

User's current question: "${userQuery}"
${historyContext}

Relevant documents from the database:
${context}

Answer guidelines:
- If the query is about crimes (e.g., accident, theft, harassment), include:
  \u2022 Practical steps to take
  \u2022 FIR filing process (if applicable)
  \u2022 Related IPC sections or rights
- If the query is civil / general (contracts, property, rights, etc.):
  \u2022 Provide practical steps
  \u2022 Relevant Indian laws / acts
  \u2022 Avoid FIR unless it's a criminal matter
- Always give the answer clearly in steps.
- Use simple, easy-to-understand language.
`;
    try {
      const result = await gemini.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      if (text && text.length > 0) {
        console.log("Enhanced Gemini response successful");
        return text;
      }
    } catch (gErr) {
      console.error("Enhanced Gemini generation failed:", gErr);
      console.error("Enhanced Gemini error details:", JSON.stringify(gErr, null, 2));
    }
    try {
      const fallback = await generateLegalResponse(userQuery, context, conversationHistory);
      return fallback.trim();
    } catch (fallbackErr) {
      console.error("Enhanced OpenAI fallback failed:", fallbackErr);
      const ruleBased = generateRuleBasedResponse(userQuery);
      if (ruleBased) return ruleBased;
      return `I'm currently experiencing technical difficulties with the AI services. However, I can provide general guidance for your question: "${userQuery}"

For legal matters, please:
- Document all facts and evidence
- Consult with a qualified lawyer
- File necessary complaints with appropriate authorities
- Keep records of all communications

This is general information only and not legal advice.`;
    }
  } catch (error) {
    console.error("Enhanced legal response error:", error);
    return "I apologize, but I'm having trouble accessing the legal database right now. Please try again in a moment, or consider consulting with a qualified lawyer for immediate assistance.";
  }
}

// server/routes.ts
import path from "path";
import express from "express";
import { fileURLToPath } from "url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
async function registerRoutes(app2) {
  const clientDistPath = path.join(__dirname, "../dist/public");
  const fs2 = await import("fs");
  if (fs2.existsSync(clientDistPath)) {
    app2.use(express.static(clientDistPath));
  }
  app2.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Server is running" });
  });
  app2.use((req, res, next) => {
    if (req.session?.userId) {
      req.user = { claims: { sub: req.session.userId } };
      return next();
    }
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const userId = authHeader.split(" ")[1];
      if (userId) {
        req.user = { claims: { sub: userId } };
        return next();
      }
    }
    next();
  });
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.post("/api/auth/signup", async (req, res) => {
    try {
      const signupData = req.body;
      if (!signupData.email || !signupData.password || !signupData.firstName || !signupData.lastName) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const existingUser = await storage.getUserByEmail(signupData.email);
      if (existingUser) {
        return res.status(400).json({ error: "An account already exists with this email" });
      }
      const newUser = await storage.createUserFromSignup(signupData);
      res.status(201).json({
        message: "User created successfully",
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role,
          isVerified: newUser.isVerified
        }
      });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password, role } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      const user = await storage.authenticateUser(email, password);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      if (role && user.role !== role) {
        return res.status(403).json({
          error: `Access denied. This account is registered as a ${user.role}, not a ${role}.`
        });
      }
      if (req.session) {
        req.session.userId = user.id;
      }
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });
  app2.post("/api/auth/lawyer-login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      const user = await storage.authenticateUser(email, password);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      if (user.role !== "lawyer") {
        return res.status(403).json({
          error: "Access denied. This account is not registered as a lawyer."
        });
      }
      if (req.session) {
        req.session.userId = user.id;
      }
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      console.error("Error during lawyer login:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });
  app2.post("/api/auth/logout", (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
          return res.status(500).json({ error: "Failed to logout" });
        }
        res.clearCookie("connect.sid");
        res.json({ success: true });
      });
    } else {
      res.json({ success: true });
    }
  });
  app2.post("/api/chat/conversations", async (req, res) => {
    try {
      const conversationData = req.body;
      const userId = req.user.claims.sub;
      console.log("Creating conversation with userId:", userId);
      console.log("Conversation data:", conversationData);
      const conversation = await storage.createConversation({
        ...conversationData,
        userId
      });
      console.log("Conversation created:", conversation);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });
  app2.get("/api/lawyer/conversations", isLawyer, async (req, res) => {
    try {
      const lawyerId = req.user.claims.sub;
      const convs = await storage.getLawyerConversations(lawyerId);
      res.json(convs);
    } catch (error) {
      console.error("Error fetching lawyer conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });
  app2.get("/api/lawyer/conversations/:id/messages", isLawyer, async (req, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getConversation(parseInt(id));
      if (!conversation || conversation.lawyerId !== req.user.claims.sub) {
        return res.status(403).json({ error: "Access denied" });
      }
      const messages = await storage.getConversationMessages(parseInt(id));
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });
  app2.post("/api/lawyer/conversations/:id/messages", isLawyer, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const conversation = await storage.getConversation(parseInt(id));
      if (!conversation || conversation.lawyerId !== req.user.claims.sub) {
        return res.status(403).json({ error: "Access denied" });
      }
      const lawyerMessage = await storage.createMessage({
        conversationId: parseInt(id),
        role: "lawyer",
        content
      });
      res.status(201).json({ lawyerMessage });
    } catch (error) {
      console.error("Error sending lawyer message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });
  app2.get("/api/chat/conversations", async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Fetching conversations for user:", userId);
      console.log("User object:", req.user);
      const conversations = await storage.getUserConversations(userId);
      console.log("Conversations found:", conversations.length);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });
  app2.post("/api/chat/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const messageData = req.body;
      const userId = req.user.claims.sub;
      console.log("Creating message for conversation:", id);
      console.log("Message data:", messageData);
      console.log("User ID:", userId);
      const conversation = await storage.getConversation(parseInt(id));
      if (!conversation || conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const userMessage = await storage.createMessage({
        conversationId: parseInt(id),
        role: "user",
        content: messageData.content
      });
      console.log("User message created:", userMessage);
      if (conversation && conversation.type === "lawyer-user") {
        try {
          const mainLine = messageData.content.split("\n")[0].trim().slice(0, 120);
          if (mainLine) {
            await storage.updateConversationTitle(parseInt(id), mainLine);
          }
        } catch {
        }
        return res.status(201).json({ userMessage });
      }
      const conversationMessages = await storage.getConversationMessages(parseInt(id));
      console.log("Conversation history length:", conversationMessages.length);
      const conversationHistory = conversationMessages.map((msg) => `${msg.role}: ${msg.content}`);
      let aiResponse;
      try {
        console.log("Generating AI response...");
        aiResponse = await generateEnhancedLegalResponse(messageData.content, conversationHistory);
        console.log("AI response generated successfully");
      } catch (aiError) {
        console.error("AI response generation error:", aiError);
        aiResponse = "I apologize, but I'm having trouble processing your request right now. Please try again in a moment.";
      }
      const assistantMessage = await storage.createMessage({
        conversationId: parseInt(id),
        role: "assistant",
        content: aiResponse
      });
      try {
        const mainLine = messageData.content.split("\n")[0].trim().slice(0, 120);
        if (mainLine) {
          await storage.updateConversationTitle(parseInt(id), mainLine);
        }
      } catch (e) {
      }
      console.log("Assistant message created:", assistantMessage);
      res.status(201).json({
        userMessage,
        assistantMessage
      });
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ error: "Failed to create message" });
    }
  });
  app2.get("/api/chat/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      console.log("Fetching messages for conversation:", id);
      console.log("User ID:", userId);
      const conversation = await storage.getConversation(parseInt(id));
      if (!conversation || conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const messages = await storage.getConversationMessages(parseInt(id));
      console.log("Messages found:", messages.length);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });
  app2.get("/api/legal/categories", async (req, res) => {
    try {
      const categories = await storage.getLegalCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching legal categories:", error);
      res.status(500).json({ error: "Failed to fetch legal categories" });
    }
  });
  app2.get("/api/legal/articles", async (req, res) => {
    try {
      const { search, categoryId } = req.query;
      let articles;
      if (search) {
        articles = await storage.searchLegalArticles(search);
      } else if (categoryId) {
        articles = await storage.getLegalArticles(parseInt(categoryId));
      } else {
        articles = await storage.getLegalArticles();
      }
      res.json(articles);
    } catch (error) {
      console.error("Error fetching legal articles:", error);
      res.status(500).json({ error: "Failed to fetch legal articles" });
    }
  });
  app2.post("/api/complaints", async (req, res) => {
    try {
      const complaintData = req.body;
      const userId = req.user.claims.sub;
      const complaint = await storage.createComplaint({
        ...complaintData,
        userId
      });
      res.status(201).json(complaint);
    } catch (error) {
      console.error("Error creating complaint:", error);
      res.status(500).json({ error: "Failed to create complaint" });
    }
  });
  app2.get("/api/complaints", async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const complaints = await storage.getUserComplaints(userId);
      res.json(complaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      res.status(500).json({ error: "Failed to fetch complaints" });
    }
  });
  app2.get("/api/lawyer/complaints", isLawyer, async (req, res) => {
    try {
      const complaints = await storage.getAllComplaints();
      res.json(complaints);
    } catch (error) {
      console.error("Error fetching all complaints:", error);
      res.status(500).json({ error: "Failed to fetch complaints" });
    }
  });
  app2.put("/api/lawyer/complaints/:id/status", isLawyer, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await storage.updateComplaintStatus(id, status);
      if (status === "in_progress") {
        try {
          const complaint = await storage.getComplaint(id);
          if (complaint) {
            const lawyerId = req.user.claims.sub;
            const existing = (await storage.getLawyerConversations(lawyerId)).find((c) => c.complaintId === id);
            if (!existing) {
              await storage.createConversation({
                userId: complaint.userId,
                lawyerId,
                title: `Case ${complaint.complaintNumber}`,
                type: "lawyer-user",
                status: "active",
                complaintId: id,
                complaintNumber: complaint.complaintNumber
              });
            }
          }
        } catch (convErr) {
          console.warn("Failed to auto-create conversation for approved case:", convErr);
        }
      }
      res.json({ success: true, message: "Complaint status updated successfully" });
    } catch (error) {
      console.error("Error updating complaint status:", error);
      res.status(500).json({ error: "Failed to update complaint status" });
    }
  });
  app2.get("/api/complaints/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const complaint = await storage.getComplaint(id);
      if (!complaint) {
        return res.status(404).json({ error: "Complaint not found" });
      }
      res.json(complaint);
    } catch (error) {
      console.error("Error fetching complaint:", error);
      res.status(500).json({ error: "Failed to fetch complaint" });
    }
  });
  app2.get("/api/community/posts", async (req, res) => {
    try {
      const { limit = 20, offset = 0 } = req.query;
      const posts = await storage.getCommunityPosts(parseInt(limit), parseInt(offset));
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ error: "Failed to fetch community posts" });
    }
  });
  app2.post("/api/community/posts", async (req, res) => {
    try {
      const postData = req.body;
      const userId = req.user.claims.sub;
      const post = await storage.createCommunityPost({
        ...postData,
        userId
      });
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      res.status(500).json({ error: "Failed to create community post" });
    }
  });
  app2.post("/api/community/posts/:id/like", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      await storage.togglePostLike(parseInt(id), userId);
      res.json({ message: "Post like toggled successfully" });
    } catch (error) {
      console.error("Error toggling post like:", error);
      res.status(500).json({ error: "Failed to toggle post like" });
    }
  });
  app2.post("/api/community/posts/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const commentData = req.body;
      const userId = req.user.claims.sub;
      const comment = await storage.addPostComment({
        postId: parseInt(id),
        userId,
        content: commentData.content
      });
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ error: "Failed to add comment" });
    }
  });
  app2.get("/api/community/posts/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getPostComments(parseInt(id));
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}
var isAuthenticated = (req, res, next) => {
  if (req.user?.claims?.sub || req.session?.userId) {
    return next();
  }
  res.status(401).json({ error: "Unauthorized" });
};
var isLawyer = async (req, res, next) => {
  try {
    const userId = req.user?.claims?.sub || req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const user = await storage.getUser(userId);
    if (!user || user.role !== "lawyer") {
      return res.status(403).json({ error: "Access denied. Only lawyers can access this endpoint." });
    }
    req.lawyer = user;
    next();
  } catch (error) {
    console.error("Error checking lawyer role:", error);
    res.status(500).json({ error: "Failed to verify lawyer role" });
  }
};

// server/vite.ts
import express2 from "express";
import fs from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "..", "dist", "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express2.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
import session from "express-session";
import dotenv2 from "dotenv";
import path4 from "path";
dotenv2.config();
var app = express3();
app.use(express3.json());
app.use(express3.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || "lawyer-connect-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1e3
    // 24 hours
  }
}));
app.use((req, res, next) => {
  const start = Date.now();
  const path5 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path5.startsWith("/api")) {
      let logLine = `${req.method} ${path5} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  try {
    await connectToDatabase();
    log("Connected to MongoDB successfully");
  } catch (error) {
    log(`Failed to connect to MongoDB: ${error instanceof Error ? error.message : String(error)}`);
    log("Continuing without database connection for development...");
  }
  const server = await registerRoutes(app);
  if (app.get("env") === "development") {
    try {
      await setupVite(app, server);
      log("Vite development server setup complete");
    } catch (error) {
      log(`Vite setup failed: ${error instanceof Error ? error.message : String(error)}`);
      log("Falling back to static file serving...");
      serveStatic(app);
    }
  } else {
    serveStatic(app);
  }
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API endpoint not found" });
    }
    if (app.get("env") === "development") {
      res.status(500).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>LawyerConnect - Development Error</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { color: #e74c3c; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>\u{1F916} LawyerConnect</h1>
            <p class="error">Development server error: Vite middleware not properly configured.</p>
            <p>Please restart the development server with: <code>npm run dev</code></p>
          </div>
        </body>
        </html>
      `);
    } else {
      const clientDistPath = path4.join(process.cwd(), "dist", "public");
      res.sendFile(path4.join(clientDistPath, "index.html"));
    }
  });
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
  });
  const port = parseInt(process.env.PORT || "5000", 10);
  let isStarting = false;
  const startServer = (port2) => {
    if (isStarting) return;
    isStarting = true;
    const tryListen = (p) => {
      server.once("error", (err) => {
        if (err.code === "EADDRINUSE") {
          log(`Port ${p} is in use, trying ${p + 1}`);
          try {
            server.close(() => {
              tryListen(p + 1);
            });
          } catch {
            tryListen(p + 1);
          }
        } else {
          console.error("Server error:", err);
          process.exit(1);
        }
      });
      server.listen(p, "0.0.0.0", () => {
        log(`Server running on http://localhost:${p}`);
        isStarting = false;
      });
    };
    tryListen(port2);
  };
  startServer(port);
})();
app.use(session({
  secret: "your-secret-key",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: process.env.NODE_ENV === "production" }
}));
