
# ⚖️ MyLawyer: AI-Powered Legal Assistance  

![License](https://img.shields.io/badge/license-Academic-blue.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)
![Platform](https://img.shields.io/badge/platform-ReactNative%20|%20Node.js%20|%20MongoDB-orange)
![AI](https://img.shields.io/badge/AI-RAG%20|%20Gemini%20API%20|%20Qdrant-purple)

> **An AI-powered mobile application that simplifies access to legal information and justice through intelligent automation and conversation.**

---

## 🧭 Overview  

**MyLawyer** is an AI-powered legal assistant designed to make legal guidance more accessible, understandable, and affordable.  
Using **Retrieval-Augmented Generation (RAG)** with **Google Gemini API** and **Qdrant Cloud**, the app delivers contextual and source-backed legal information in natural language.  

The system integrates:
- A smart AI chatbot for legal queries  
- A complaint filing and tracking system  
- A community forum  
- A simplified law library  
- Secure user authentication  

---

## 🌍 Vision  

> “To democratize access to legal guidance and empower individuals with knowledge about their rights and the law.”

---

## 🧠 Key Features  

| Feature | Description |
|----------|-------------|
| 🤖 **AI Legal Chatbot** | RAG-powered chatbot using Gemini API and Qdrant Cloud for accurate, source-backed responses. |
| 🧾 **Complaint Management System** | Enables users to file, manage, and track legal or civic complaints. |
| 📚 **Digital Law Library** | Offers simplified and categorized legal information for general understanding. |
| 💬 **Community Forum** | Interactive space for users to share experiences, discuss issues, and learn from peers. |
| 🔐 **Secure Authentication** | JWT tokens and role-based access for users, lawyers, and administrators. |
| 📱 **Cross-Platform Support** | Built using React Native for both Android and iOS platforms. |

---

## 🛠️ Tech Stack  

| Layer | Technologies |
|-------|---------------|
| **Frontend** | React Native |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas |
| **AI & NLP** | Google Gemini API, Qdrant Cloud, HuggingFace Embeddings |
| **Security** | JWT Authentication, Role-Based Access Control |
| **Version Control** | Git & GitHub |
| **Deployment** | Cloud Hosting & GitHub |

---

## 🧩 System Architecture  

```

User
│
▼
React Native (Frontend)
│
▼
Node.js + Express.js (Backend)
│
▼
Retrieval-Augmented Generation (RAG)
│ ├── Qdrant Cloud → Retrieves legal documents
│ └── Gemini API → Generates AI-based context responses
│
▼
MongoDB Atlas (Database)

````

---

## ⚙️ Installation & Setup  

### 🔧 Prerequisites  
- Node.js v18 or higher  
- MongoDB Atlas account  
- Qdrant Cloud API key  
- Google Gemini API key  

### 🧾 Steps  

```bash
# 1️⃣ Clone the Repository
git clone https://github.com/dixitharaju/MyLawyerApp.git
cd MyLawyerApp

# 2️⃣ Install Dependencies
npm install

# 3️⃣ Configure Environment Variables
# Create a .env file and include the following:

MONGODB_URI=your_mongodb_connection_string
QDRANT_API_KEY=your_qdrant_api_key
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secret_token
PORT=5000

# 4️⃣ Run the Backend
npm start

# 5️⃣ Run the Frontend (React Native)
cd frontend
npm start
````

---

## 📱 Usage

* **Login / Sign Up** → Register as User, Lawyer, or Admin
* **Ask Legal Questions** → Interact with AI chatbot in simple language
* **File Complaints** → Submit, monitor, and manage cases
* **Access Law Library** → Read categorized laws and rights information
* **Join Community Forum** → Share insights and learn collaboratively

---

## 🧠 AI Chatbot Workflow

```mermaid
flowchart TD
A[User Query] --> B[Sentence Embedding (MiniLM)]
B --> C[Qdrant Vector Search]
C --> D[Retrieve Relevant Legal Documents]
D --> E[Gemini API: Generate Contextual Response]
E --> F[Display Answer to User]
```

**Retrieval-Augmented Generation (RAG)** ensures every response is grounded in real legal data — improving accuracy, reliability, and user trust.

---

## 🔒 Security

* 🔐 **JWT Authentication** for secure API access
* 🧱 **Role-Based Access Control** for Users, Lawyers & Admins
* 🧩 **Data Encryption** for sensitive legal data
* 🌐 **HTTPS Communication** between frontend and backend
* 🧭 **Anonymous Feedback** system for improving AI responses

---

## 🧪 Testing

| Test Type               | Description                                     |
| ----------------------- | ----------------------------------------------- |
| **Unit Testing**        | Tested React and Node modules independently     |
| **Integration Testing** | Verified data flow between API, DB, and AI      |
| **System Testing**      | Evaluated app performance and reliability       |
| **UAT**                 | Conducted user trials to validate app usability |

✅ **Results:**

* 98% of test cases passed successfully
* Average response time: < 10 seconds
* Stable performance under concurrent usage

---


## 🔮 Future Enhancements

* 🌍 **Multilingual Support** → Kannada, Hindi, Tamil, etc.
* 🧑‍💼 **Direct Lawyer-Client Consultation** → Secure chat or video sessions
* 🏛️ **Integration with Gov Portals** → DigiLocker, eCourts, etc.
* 📶 **Offline Access Mode** → For rural and low-connectivity users
* 📊 **Analytics Dashboard** → For legal professionals and admins

---

## 👩‍💻 Contributors

| Name                             | Role                     |
| -------------------------------- | ------------------------ |
| **Daksh Chandiramani (2341617)** | Frontend Developer       |
| **Dixitha V (2341623)**          | Backend & AI Integration |
| **Sristi Vasani (2341661)**      | Database & UI Design     |
| **Dr. Smera C**                  | Project Supervisor       |

---

## 🏛️ Academic Information

Developed as part of the **V Semester BCA Mini Project (2025)**
**Department of Computer Science**
**CHRIST (Deemed to be University), Bangalore**

---

## 🪪 License

This project is developed for **academic and non-commercial use** only.
© 2025 *Team MyLawyer*. All Rights Reserved.

---


```

---

Would you like me to also generate a **short GitHub repository description and tagline** (for the top of your repo page — under the project title)? It helps make the project look professional when others visit.
```
