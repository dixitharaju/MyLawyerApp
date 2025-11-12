# ⚖️ MyLawyer: AI-Powered Legal Assistance  

![License](https://img.shields.io/badge/license-Academic-blue.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)
![Platform](https://img.shields.io/badge/platform-ReactNative%20|%20Node.js%20|%20MongoDB-orange)
![AI](https://img.shields.io/badge/AI-RAG%20|%20Gemini%20API%20|%20Qdrant-purple)

> **An AI-driven mobile legal assistant that simplifies access to justice through natural language conversations and smart automation.**

---

## 🧭 Overview  

**MyLawyer** bridges the gap between people and legal knowledge by offering an **AI-powered chatbot**, **legal resource library**, and **complaint management system** — all within a single, secure mobile app.  
It provides instant answers to legal queries using **Retrieval-Augmented Generation (RAG)** with **Google Gemini API** and **Qdrant Cloud**, helping users understand their rights and take informed action.

---

## 🌍 Vision  

> “To democratize access to legal guidance by making legal information affordable, understandable, and universally accessible.”  

---

## 🧠 Key Features  

| Feature | Description |
|----------|-------------|
| 🤖 **AI Legal Chatbot** | Uses RAG with Gemini API to provide simplified, source-backed legal answers. |
| 🧾 **Complaint Management** | File and track complaints under various legal categories. |
| 📚 **Law Library** | Access categorized and simplified laws for easy understanding. |
| 🔐 **Secure Authentication** | JWT + Role-based access control for users, lawyers, and admins. |
| 📱 **Cross-Platform App** | Built with React Native — works on Android and iOS. |

---

## 🛠️ Tech Stack  

| Layer | Technologies Used |
|-------|-------------------|
| **Frontend** | React Native |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas |
| **AI & NLP** | Google Gemini API, Qdrant Cloud, HuggingFace Embeddings |
| **Auth & Security** | JWT, Role-Based Access Control |
| **Version Control** | Git & GitHub |
| **Deployment** | Cloud & GitHub Pages |

---

## 🧩 System Architecture  

User
│
▼
React Native (Frontend)
│
▼
Express.js + Node.js (Backend)
│
▼
Retrieval-Augmented Generation (RAG)
│ ├── Qdrant Cloud → Retrieves relevant legal texts
│ └── Gemini API → Generates AI-based responses
│
▼
MongoDB Atlas (Data Storage)



## ⚙️ Installation & Setup  

### 🔧 Prerequisites  
- Node.js v18 or higher  
- MongoDB Atlas cluster  
- Qdrant Cloud account  
- Google Gemini API key  

### 🧾 Steps  

```bash
# 1️⃣ Clone the Repository
git clone https://github.com/dixitharaju/MyLawyerApp.git
cd MyLawyerApp

# 2️⃣ Install Dependencies
npm install

# 3️⃣ Configure Environment Variables
# Create a .env file and add:
MONGODB_URI=your_mongodb_connection_string
QDRANT_API_KEY=your_qdrant_api_key
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secret_key
PORT=5000

# 4️⃣ Run the Backend
npm start

# 5️⃣ Run the Frontend (React Native)
cd frontend
npm start
📱 Usage
Login / Signup – Register as User, Lawyer, or Admin.

Ask Legal Questions – Chat with the AI bot using natural language.

File Complaints – Submit and track your legal cases.

Access Law Library – Browse categorized laws and templates.

Community Forum – Engage and discuss real-life legal experiences.

🧠 AI Chatbot Flow
mermaid
Copy code
flowchart TD
A[User Query] --> B[Sentence Embedding (MiniLM)]
B --> C[Qdrant Vector Search]
C --> D[Retrieve Relevant Legal Documents]
D --> E[Gemini API: Generate Contextual Answer]
E --> F[Response Displayed to User]
Powered by Retrieval-Augmented Generation (RAG)
Each answer is backed by verified legal documents — ensuring factual accuracy and reliability.

🔒 Security
🔐 JWT Authentication for API access

🧱 Role-Based Access Control (RBAC) for different users

🧩 Data Encryption in MongoDB

🌐 HTTPS communication between frontend & backend

🧭 Anonymous Feedback collection to refine AI

🧪 Testing
Test Type	Description
Unit Testing	Checked individual React and Node modules
Integration Testing	Tested data flow between AI, DB, and backend
System Testing	Full-stack performance testing
User Acceptance (UAT)	Real-user validation on Android devices

✅ Results:

98% test cases passed

Average chatbot response: <10 seconds

High performance under concurrent load


🔮 Future Enhancements
🌍 Multilingual Support (Kannada, Hindi, Tamil, etc.)
🧑‍💼 Direct Lawyer-Client Consultation (via chat or video)
🏛️ Integration with Gov Portals (DigiLocker, eCourts)
📶 Offline Mode for rural accessibility
📈 Analytics Dashboard for lawyers and admins

👩‍💻 Contributors
Daksh Chandiramani (2341617)
Dixitha V (2341623)	
Sristi Vasani (2341661)	
Dr. Smera C	Project Guide

🏛️ Academic Details
Developed as part of the V Semester BCA Mini Project (2025)
Department of Computer Science
CHRIST (Deemed to be University), Bangalore

🪪 License
This project is licensed for academic and non-commercial use only.
© 2025 Team MyLawyer. All rights reserved.

