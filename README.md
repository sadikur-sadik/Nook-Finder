# 📚 NookFinder
### Find Your Next Productive Afternoon.
A full-stack, industry-ready platform bridging the gap between remote workers and quiet, welcoming workspace "nooks" (independent cafés, public libraries, hotel lobbies, and study spaces).

![NookFinder Homepage Preview](NookFinder-Frontend/public/image.png)

## 🔗 Resources & Live Links
*   **Live Web Application:** [https://nook-finder.vercel.app](https://nook-finder.vercel.app)
*   **Frontend Repository:** [https://github.com/sadikur-sadik/NookFinder](https://github.com/sadikur-sadik/NookFinder)
*   **Backend API Repository:** [https://github.com/sadikur-sadik/NookFinder-Backend](https://github.com/sadikur-sadik/NookFinder-Backend)

---

## 📝 Project Overview
NookFinder is an industry-level, full-stack web application designed to help digital nomads, freelancers, and students find distraction-free third spaces to work from. It streamlines workspace discovery, verified reviews, operational telemetry tracking, and seat bookings within a unified platform.

Built with a highly secure session-sharing architecture, the application integrates a Next.js client for fluid rendering, an Express.js server for a robust API layer, MongoDB for high-performance native database queries, Better Auth for authentication, and Groq (Llama 3.1) for blazing-fast, free-tier Agentic AI features.

---

## 👥 Platform Functionality

### 💼 Workspace Host Interface
*   **Listing Control:** Submit a new study/work nook, update nook details, and manage publication states (Draft/Public).
*   **AI Vibe Assistant (Powered by Groq & Llama 3.1):** Seamlessly auto-generate highly engaging short-vibe pitches and full descriptions for listings using the built-in "AI Vibe & Description Generator". This feature analyzes host selected tag properties (e.g. WiFi speed, noise levels, power outlet sparsity, food/drinks availability) and a short rough idea to write compelling, invite-oriented copy.
*   **Workspace Monitoring:** Track, edit, and delete self-submitted nooks via a fully responsive, non-table cards list panel.

### 📖 Remote Worker Interface
*   **Interactive Explorer:** Search and discover nooks by name, type, or neighborhood. Filter dynamically by Noise Level and Outlet Density.
*   **Dynamic Booking System:** Secure a work slot at any public or café nook instantly. 
*   **Boarding-Pass Ticket Engine:** Generate a high-fidelity physical-style boarding pass booking ticket, complete with unique reference codes and simulated barcodes, and download it instantly as a PDF or high-resolution PNG image.

---

## 🤖 Deep-Dive: AI Features & Integrations

### ⚡ AI Vibe & Description Writer
Located in the "Add Nook" dashboard, this feature enables hosts to produce publication-ready listings instantly. Powered by **Meta Llama 3.1 (8B Instant)** on Groq:
- **Parameter Mapping:** The endpoint processes the host's selected metadata tags (such as noise levels, power socket density, wifi speed) and translates them into descriptive prose highlighting specific remote work amenities.
- **Dynamic Frontend Insertion:** A typing simulator on the frontend types out the generated text character-by-character over a smooth 1.5-second animation, giving the page a premium, reactive feel.

### 💬 Conversational AI Platform Concierge
The **NookFinder Concierge** (`/ai-assistant`) acts as an automated digital guide for nomads. Powered by **Groq Llama 3.1** completions:
- **Conversation State Retention:** Maintained via a clean history array passed from the client and processed on the backend, enabling fluid multi-turn context retention.
- **Zero-Trust Token Validation:** Fully protected by database-native session validation middleware (allowing any authenticated user access regardless of their role).
- **Intelligent Prompting & Guidelines:** Hardcoded platform context instructs the Concierge on remote-work etiquette (cafe laptop rules, library silence policies) and booking guidelines (tickets, redirects).

---

## 🚀 Core & Extra Features
*   **Google Social Login & Email Session Auth:** Integrates Better Auth for secure, production-ready session management, automatically sharing database session tokens with the Express API.
*   **Boarding Pass Ticket downloads:** Integrates client-side canvas rendering (`html2canvas`) and PDF compilers (`jspdf`) to let users download physical-style tickets in one click.
*   **Groq AI Vibe Writer:** Leverages Meta's Llama 3.1 via Groq for near-instant, always-free AI content generation inside the "Add Nook" form, eliminating manual listing writing friction.
*   **Database-Driven Querying & Filtering:** Implements efficient search, sorting (by wifiSpeed, ratings, opening times), and multi-key filtering directly on native MongoDB query strings.
*   **Persistent & Shareable Search States:** Reflects search, pagination, and filter parameters directly in the URL query strings, allowing specific search results to be easily copied and shared.
*   **Responsive Dark/Light Modes:** Full native theme switching using `next-themes` and Tailwind CSS v4, with exhaustive visual sweeps preventing text-contrast issues.

---

## 🛠️ Technologies Used

### Frontend Stack
*   **Framework:** Next.js (React 19)
*   **Styling & Components:** Tailwind CSS v4, Hero UI, CSS3
*   **State & Flow:** TypeScript, React Toastify
*   **Authentication:** Better Auth (with MongoDB adapter)
*   **Animations:** Motion (formerly Framer Motion)
*   **Document Compilation:** html2canvas, jspdf

### Backend Stack
*   **Runtime Environment:** Node.js (TypeScript compiled to index.js)
*   **Framework:** Express.js (v5)
*   **Database:** MongoDB (Native driver, no Mongoose)
*   **Security & Session:** jose-cjs (JWT/Session parsing), CORS, Dotenv

---

## 📦 Project Dependencies

### Frontend Dependencies (package.json)
```json
{
  "dependencies": {
    "next": "^16.2.9",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "@heroui/react": "^3.2.1",
    "@heroui/styles": "^3.2.1",
    "better-auth": "^1.6.19",
    "@better-auth/mongo-adapter": "^1.6.19",
    "mongodb": "^7.3.0",
    "motion": "^12.40.0",
    "next-themes": "^0.4.6",
    "html2canvas": "^1.4.1",
    "jspdf": "^2.5.1",
    "react-toastify": "^11.1.0",
    "lucide-react": "^0.469.0"
  },
  "devDependencies": {
    "tailwindcss": "^4",
    "@tailwindcss/postcss": "^4",
    "eslint": "^9",
    "eslint-config-next": "16.2.9"
  }
}
```

### Backend Dependencies (package.json)
```json
{
  "dependencies": {
    "express": "^5.2.1",
    "mongodb": "^7.3.0",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "jose-cjs": "^6.2.3"
  }
}
```

---

## 💻 Getting Started (Local Development Guide)

### 📋 Prerequisites
Ensure you have the following installed on your local machine:
- Node.js (v18.x or higher)
- MongoDB Atlas URI
- Git

### 1️⃣ Setting Up the Backend Server
1. Clone the repository:
   ```bash
   git clone https://github.com/sadikur-sadik/NookFinder-Backend.git
   cd NookFinder-Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables: Create a `.env` file in the root of the backend folder:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/nookfinder
   GROQ_API_KEY=gsk_your_actual_groq_api_key_here
   ```
4. Start the compiled backend server:
   ```bash
   npm run build
   npm start
   ```
   The backend API will start running locally at `http://localhost:5000`.

### 2️⃣ Setting Up the Frontend Client
1. Clone the repository:
   ```bash
   git clone https://github.com/sadikur-sadik/NookFinder.git
   cd NookFinder
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables: Create a `.env` file in the root of the frontend folder:
   ```env
   BETTER_AUTH_URL=http://localhost:3000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/nookfinder
   BACKEND_URL=http://localhost:5000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000` to view the application.
