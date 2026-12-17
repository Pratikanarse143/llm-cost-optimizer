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

Follow these steps to run TokenAudit locally.

### Prerequisites

Make sure you have installed:

- Java JDK 21
- Maven
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/PratikAnarse143/llm-cost-optimizer.git
```

```bash
cd llm-cost-optimizer
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure your PostgreSQL database and update the backend environment variables.

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend will start on:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 4. Configure Environment Variables

Configure the required environment variables for:

- PostgreSQL database connection
- Google Gemini API
- Resend Email API
- Frontend backend API URL
- CORS allowed origins

Refer to the backend and frontend configuration files for the exact variable names.

**Important:** Never commit API keys, database passwords, or other sensitive credentials to GitHub.

---
