# ContribApp - Financial Contribution Platform

**ContribApp** is a next-generation fintech platform designed to streamline group contributions, wallet management, and financial coordination. Built with bank-grade security and a modern, intuitive user interface, it empowers users to manage syndicates, fund personal vaults, and execute seamless transactions.

![Platform Preview](https://placehold.co/1200x600/2563eb/white?text=ContribApp+Dashboard)

## Key Features

*   **🔐 Advanced Authentication**: Secure login/signup with verified handling for email and phone identifiers.
*   **💰 Digital Wallets**: create, manage, and fund personal wallets with unique IDs.
*   **🤝 Group Contributions**: Join or create contribution circles (Syndicates) with automated protocols.
*   **💳 Payment Methods**:
    *   Link multiple **Bank Cards** (Visa/Mastercard).
    *   Connect **Bank Accounts** for withdrawals.
    *   Secure "Save for Future" functionality.
*   **💸 Transactions**:
    *   **Deposit**: Load funds via Card or Transfer.
    *   **Transfer**: Send money to peers or withdraw to bank accounts.
    *   **Real-time Updates**: Instant balance reflection.
*   **🤖 Aura AI Assistant**: An intelligent, context-aware support droid capable of guiding users through app navigation, transaction flows, and account management.

---

## 🛠️ Technology Stack

This project leverages a cutting-edge full-stack architecture ensuring scalability and performance.

### Frontend
*   **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **UI Components**: Radix UI & Shadcn/ui
*   **State Management**: Zustand
*   **Icons**: Lucide React
*   **Animations**: Tailwind Animate

### Backend
*   **Framework**: [NestJS](https://nestjs.com/)
*   **Language**: TypeScript
*   **Database ORM**: TypeORM
*   **Database**: PostgreSQL / SQLite (Dev)
*   **Security**: JWT (JSON Web Tokens), BCrypt hashing
*   **API Documentation**: Swagger/OpenAPI (Planned)

---

## ⚙️ Installation & Setup

Follow these steps to set up the development environment.

### Prerequisites
*   Node.js (v18 or higher)
*   npm or yarn
*   Git

### 1. Clone the Repository
```bash
git clone https://github.com/ProfHezzy/contributionApp.git
cd contributionApp
```

### 2. Backend Setup
```bash
cd backend
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run the backend server
npm run start:dev
```
*The backend will start on `http://localhost:3000` (or configured port).*

### 3. Frontend Setup
Open a new terminal.
```bash
cd frontend
# Install dependencies
npm install

# Run the development server
npm run dev
```
*The frontend will start on `http://localhost:3001`.*

---

## 📖 Usage Guide

1.  **Sign Up**: Create an account using your email and a secure password.
2.  **Dashboard**: View your total assets and recent activity.
3.  **Create Wallet**: Go to "Wallets" and generate your first Personal Vault.
4.  **Deposit**: Use the "Deposit" button to add test funds (Mock Payment Gateway enabled).
5.  **Aura AI**: Stuck? Click the chat bubble in the bottom right to ask Aura for help (e.g., *"How do I join a group?"*).

---

## 👤 Project Owner & Contact

**Hezekiah Olawale Ojenike (Founder/CEO Mindset Information Technology)**
*Lead Architect & Developer*

For support, inquiries, or investment opportunities, please reach out via:

*   **📞 Phone**: +234 814 027 2765
*   **📧 Email**: hezekiahonline94@gmail.com
*   **🌐 Website**: [www.contribapp.com](http://localhost:3001)

---

*© 2026 ContribApp Inc. All rights reserved.*