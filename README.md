# TokenAudit by Meterline

### Understand. Optimize. Save.

**An AI-powered LLM Cost Intelligence and Optimization Platform**

TokenAudit by Meterline is a full-stack web application designed to help developers, startups, and businesses understand, analyze, and optimize their Large Language Model (LLM) API expenses.

The platform uses AI-powered workload analysis to identify potential cost-saving opportunities and provides actionable recommendations to reduce LLM spending without unnecessarily compromising performance.

With an intuitive dashboard, detailed cost breakdowns, and intelligent optimization suggestions, TokenAudit makes LLM cost management easier, smarter, and more transparent.

## 🚀 Live Demo

**[Explore TokenAudit](https://llm-cost-optimizer-self.vercel.app/)**

## ✨ Key Features

- **AI-Powered Workload Analysis:** Analyze LLM workloads using Google Gemini AI.
- **Manual Workload Entry:** Add and manage workload details manually.
- **Cost Estimation:** Calculate and compare estimated LLM API expenses.
- **Intelligent Cost Optimization:** Get recommendations to reduce unnecessary spending.
- **Model Downgrade Suggestions:** Identify opportunities to use more cost-effective models.
- **Prompt Caching Optimization:** Discover potential savings through prompt caching.
- **Batch Processing Recommendations:** Identify workloads that may benefit from batch pricing.
- **Intelligent Model Routing:** Explore suitable models based on workload requirements.
- **Interactive Dashboard:** Visualize usage, spending, and optimization opportunities.
- **PDF Executive Reports:** Generate downloadable cost analysis reports.
- **Shareable Reports:** Share cost analysis reports through unique links.
- **Email Report Delivery:** Send reports directly through email.
- **Responsive UI:** Access the platform across desktop, tablet, and mobile devices.

## 🛠️ Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- Lucide React
- Framer Motion

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Maven

### Database
- PostgreSQL

### AI & Integrations
- Google Gemini API
- Resend Email API

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- GitHub – Version Control

## 🔄 How It Works

TokenAudit follows a simple workflow to help users understand and optimize their LLM expenses.

1. **Enter Workload Details**
   - Upload or provide workload information for analysis.
   - Alternatively, enter workload details manually.

2. **AI-Powered Analysis**
   - Google Gemini AI analyzes the provided workload information.
   - The system extracts relevant details for cost estimation.

3. **Cost Estimation**
   - Estimate LLM usage costs based on workload requirements.
   - Review cost breakdowns through the dashboard.

4. **Optimization Recommendations**
   - Identify opportunities to reduce API expenses.
   - Explore model downgrade, prompt caching, batch processing, and intelligent routing recommendations.

5. **Review and Share Reports**
   - Generate PDF executive reports.
   - Share reports through unique links.
   - Deliver reports through email.

## 💡 Optimization Strategies

TokenAudit focuses on practical ways to optimize LLM API spending:

| Strategy | Description |
|---|---|
| Model Downgrade | Identify opportunities to use more cost-effective models. |
| Prompt Caching | Reduce repeated input processing costs where caching is supported. |
| Batch Processing | Explore batch pricing for suitable workloads. |
| Intelligent Routing | Select suitable models based on workload requirements. |

## 🏗️ System Architecture

TokenAudit follows a client-server architecture where the React frontend communicates with the Java Spring Boot backend through REST APIs.

The backend processes requests, interacts with PostgreSQL, integrates with Google Gemini AI for workload analysis, and uses Resend for email delivery.

### Architecture Overview

```text
                   USER
                     |
                     v
          +----------------------+
          |   React Frontend     |
          | TypeScript + Vite    |
          +----------------------+
                     |
                REST APIs
                     |
                     v
          +----------------------+
          |   Spring Boot API    |
          |       Java 21        |
          +----------------------+
              |       |       |
              |       |       |
              v       v       v
        +---------+ +---------+ +----------+
        |PostgreSQL| | Gemini  | | Resend   |
        | Database | |   AI    | | Email API|
        +---------+ +---------+ +----------+
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| React Frontend | Provides the user interface and dashboard. |
| Spring Boot Backend | Handles business logic and REST API requests. |
| PostgreSQL | Stores application data. |
| Google Gemini AI | Analyzes workload information and extracts relevant details. |
| Resend | Handles email report delivery. |
| Vercel | Hosts the frontend application. |
| Render | Hosts the backend application. |

### Application Flow

1. Users interact with the React frontend.
2. The frontend sends requests to the Spring Boot backend.
3. The backend processes requests and communicates with the required services.
4. PostgreSQL stores and retrieves application data.
5. Gemini AI processes workload analysis requests.
6. The backend returns results to the frontend.
7. Users can view analysis, optimization recommendations, and reports.
8. Resend handles email report delivery.

## 📸 Screenshots & Demo Preview

Explore the TokenAudit interface and its key features.

### 🏠 Homepage

![TokenAudit Homepage](screenshots/home.png)

### 📊 Dashboard Preview

![Dashboard Preview](screenshots/dashboard-preview.png)

### 🤖 AI-Powered Workload Analysis

![AI Workload Analysis](screenshots/workload-analysis.png)

### ⚙️ Configured Workloads

![Configured Workloads](screenshots/configured-workloads.png)

### 📑 Financial Breakdown & Optimization Report

![Optimization Report](screenshots/optimization-report.png)

### 📉 Cost Savings Analysis

![Savings Breakdown](screenshots/savings-breakdown.png)

### 💡 Workload-Level Recommendations

![Workload Recommendations](screenshots/recommendations.png)

### 📤 Shareable Reports & Email Delivery

![Sharing and Email Reports](screenshots/sharing-email.png)

## ⚙️ Installation & Setup

Follow these instructions to run TokenAudit on your local machine.

### Prerequisites

Install the following software:

- Java JDK 21
- Maven
- Node.js and npm
- PostgreSQL
- Git
- Visual Studio Code or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/PratikAnarse143/llm-cost-optimizer.git
```

Navigate into the project:

```bash
cd llm-cost-optimizer
```

### 2. Database Setup

1. Install and start PostgreSQL.
2. Create a database named:

```sql
CREATE DATABASE llm_cost_optimizer;
```

**Database Migrations:** TokenAudit uses Flyway to manage database schema changes. When the Spring Boot backend starts, Flyway automatically checks and applies the available migrations.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a `.env` file using the following configuration:

```env
PORT=8081
SPRING_PROFILES_ACTIVE=postgres

DB_URL=jdbc:postgresql://localhost:5432/llm_cost_optimizer
DB_USERNAME=postgres
DB_PASSWORD=your_postgresql_password

FLYWAY_ENABLED=true

CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=onboarding@resend.dev

APP_URL=http://localhost:3000
```

Replace the placeholder values with your actual credentials.

Start the backend:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```
### 4. Frontend Setup

The React frontend is located in the root project directory.

Open a new terminal in the project root directory (the directory containing `package.json`).

Install dependencies:

```bash
npm install
```

Create a `.env` file in the root directory:

```env
VITE_PROXY_TARGET=http://localhost:8081
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

### 5. Environment Variables

TokenAudit requires environment variables to configure the backend and frontend.

**Backend configuration**

Create a `.env` file inside the `backend/` directory.

Configure the following variables:

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DB_URL | PostgreSQL connection URL |
| DB_USERNAME | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| FLYWAY_ENABLED | Enables database migrations |
| CORS_ALLOWED_ORIGINS | Allowed frontend origins |
| GEMINI_API_KEY | Google Gemini API key |
| GEMINI_MODEL | Gemini model used for AI analysis |
| RESEND_API_KEY | Resend API key |
| RESEND_FROM_EMAIL | Sender email address |
| APP_URL | Application URL |

**Frontend configuration**

Create a `.env` file in the project root directory.

```env
VITE_PROXY_TARGET=http://localhost:8081
```

This configures the Vite development server to forward API requests to the Spring Boot backend.

### 🔐 Security Guidelines

- Never commit `.env` files to GitHub.
- Never expose API keys or database passwords in frontend code.
- Keep Gemini and Resend API keys in the backend environment.
- Use secure environment variables for production deployments.

## 📁 Project Structure

```text
llm-cost-optimizer/
│
├── .github/
│   └── workflows/          # GitHub Actions workflows
│
├── backend/                # Java Spring Boot backend
│
├── screenshots/            # Project screenshots
│
├── src/                    # React frontend source code
│
├── tests/                  # Project tests
│
├── .env.example            # Environment variable template
├── .gitignore              # Git ignored files
├── ARCHITECTURE.md         # Architecture documentation
├── README.md               # Project documentation
├── package.json            # Frontend dependencies and scripts
├── package-lock.json       # Dependency lock file
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts          # Vite configuration and API proxy
├── vercel.json             # Vercel deployment configuration
└── index.html               # Frontend HTML entry point
```

## 🔮 Future Enhancements

The following improvements are potential future additions to TokenAudit:

- **Multi-Provider Expansion:** Extend support for additional LLM providers and models.
- **Real-Time Pricing Updates:** Integrate automated model pricing updates.
- **Budget Monitoring:** Introduce monthly spending limits and budget alerts.
- **Historical Cost Tracking:** Track API spending and optimization trends over time.
- **Advanced Analytics:** Provide deeper insights into workload performance and cost efficiency.
- **Team Collaboration:** Explore shared workspaces and team-level cost management.
- **Enhanced Reporting:** Introduce additional report formats and analytics exports.

## 👨‍💻 Author

**Pratik Anarse**

- GitHub: [@PratikAnarse143](https://github.com/PratikAnarse143)
- Project: TokenAudit by Meterline

If you find this project interesting, consider giving the repository a ⭐.

---

**TokenAudit by Meterline — Understand. Optimize. Save.**
