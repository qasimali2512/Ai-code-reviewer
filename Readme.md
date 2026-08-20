<div align="center">

⚡ CodeLens AI

AI-Powered Code Review • Static Analysis • Code Cleaning • GitHub Analysis

<p>
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=2800&pause=900&color=7C3AED&center=true&vCenter=true&width=720&lines=Analyze+Code+with+Confidence;Find+Issues+Before+They+Ship;Clean%2C+Review%2C+Refactor+%26+Improve;AI-Powered+Developer+Productivity" alt="Animated typing headline" />
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/OpenAI-AI-412991?style=for-the-badge&logo=openai&logoColor=white" alt="OpenAI" />
  <img src="https://img.shields.io/badge/SQLAlchemy-Database-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white" alt="SQLAlchemy" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

<p>
  <b>CodeLens AI</b> is a full-stack developer productivity platform that combines deterministic code analysis with AI-assisted review, cleaning, refactoring, quality scoring, project analysis, and GitHub repository workflows.
</p>

<br />

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7C3AED,50:2563EB,100:06B6D4&height=140&section=header&text=Code%20Intelligence%20for%20Modern%20Developers&fontSize=25&fontColor=ffffff&animation=fadeIn&fontAlignY=38" alt="Animated CodeLens AI banner" />

</div>

✨ Why CodeLens AI?

Modern codebases can become difficult to understand, review, and maintain as they grow. CodeLens AI brings multiple developer workflows into one interface:

┌───────────────────────────────────────────────────────────────┐
│                         CodeLens AI                            │
├───────────────────────────────────────────────────────────────┤
│  Upload / GitHub Repository                                   │
│                ↓                                              │
│  Project & Language Detection                                 │
│                ↓                                              │
│  Static Analysis ────────┐                                   │
│  Security Checks          │                                   │
│  Complexity Analysis      ├──→ Unified Analysis               │
│  Code Quality Rules       │                                   │
│  Comment / Structure Scan ┘                                   │
│                ↓                                              │
│  Quality Score + Issues + Insights                            │
│                ↓                                              │
│  AI Review / Clean / Refactor                                 │
│                ↓                                              │
│  Review History + Downloads + Project Tracking                │
└───────────────────────────────────────────────────────────────┘

🚀 Core Features

Feature

What it does

🔍 Static Code Analysis

Scans source code for structural, quality, complexity, and security-related issues.

🤖 AI Code Review

Uses OpenAI-powered review workflows to explain issues and suggest improvements.

🧹 Code Cleaner

Applies rule-based and project-aware cleaning workflows to improve source-code quality.

♻️ Refactoring

Helps identify and apply refactoring opportunities while preserving project intent.

📊 Quality Score

Combines analysis signals into an easy-to-understand project quality view.

🛡️ Security Analysis

Detects selected security-sensitive patterns during analysis.

🧩 Project Detection

Detects project structure and supported source files before analysis.

🐙 GitHub Analysis

Supports repository-based analysis workflows.

📦 ZIP / Repository Uploads

Accepts project archives and processes their source files.

🕘 Analysis History

Stores previous analysis information for authenticated users.

📥 Downloads

Provides downloadable analysis / cleaned-code workflows.

⚙️ Settings

Includes user-level application settings and preferences.

🔐 Authentication

Provides account authentication and protected application routes.

🧠 Analysis Pipeline

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=transparent&height=80&text=SCAN%20%E2%86%92%20ANALYZE%20%E2%86%92%20SCORE%20%E2%86%92%20REVIEW%20%E2%86%92%20IMPROVE&fontSize=22&fontColor=7C3AED&animation=fadeIn" alt="Animated analysis pipeline" />

</div>

1. 📥 Ingest

Code can enter the platform through project uploads or GitHub-oriented workflows.

2. 🧭 Detect

The backend identifies project structure, source files, and relevant programming-language information.

3. 🔎 Analyze

The analysis layer evaluates code using dedicated services for:

parsing

complexity

security patterns

comments / code structure

language analysis

project detection

repository scanning

4. 📊 Score

Analysis results are transformed into a project-level quality score and issue summary.

5. 🤖 Review

The AI review service can generate contextual explanations and improvement suggestions.

6. 🧹 Improve

Cleaning and refactoring workflows can process the source code and produce improved output.

🏗️ Architecture

                         ┌──────────────────────┐
                         │     React Frontend   │
                         │       + Vite         │
                         └──────────┬───────────┘
                                    │ HTTP / JSON
                                    ▼
                         ┌──────────────────────┐
                         │      FastAPI API     │
                         │       Backend        │
                         └──────────┬───────────┘
                                    │
             ┌──────────────────────┼──────────────────────┐
             │                      │                      │
             ▼                      ▼                      ▼
     ┌──────────────┐      ┌────────────────┐     ┌───────────────┐
     │   Analysis   │      │   AI Review     │     │  GitHub Flow  │
     │   Services   │      │    OpenAI       │     │  Repository   │
     └──────┬───────┘      └────────────────┘     └───────────────┘
            │
            ├──────────────┐
            ▼              ▼
     ┌─────────────┐  ┌───────────────┐
     │ Rule Engine │  │ Quality Score │
     └─────────────┘  └───────────────┘
            │
            ▼
     ┌──────────────────────┐
     │ SQLAlchemy Database  │
     │ Users / Projects /   │
     │ Analyses / Issues /  │
     │ Settings / History   │
     └──────────────────────┘

🛠️ Tech Stack

Frontend

React 19

Vite

React Router

Axios

Lucide React

React Icons

Modern CSS

Backend

Python

FastAPI

SQLAlchemy

Pydantic

JWT authentication

python-dotenv

OpenAI API

Git / repository processing

ZIP / file processing

Analysis Engine

The backend is organized into focused services and analyzers, including:

analysis_service.py

ai_reviewer.py

ai_review_runner.py

quality_score.py

rule_engine.py

code_cleaner.py

project_cleaner.py

github_cleaner.py

repository_scanner.py

reanalysis_service.py

review_applier.py

text_cleaner.py

📁 Project Structure

CodeLensAI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analysis.py
│   │   │   ├── github.py
│   │   │   ├── history.py
│   │   │   ├── projects.py
│   │   │   └── settings.py
│   │   │
│   │   ├── analyzer/
│   │   │   ├── comments.py
│   │   │   ├── complexity.py
│   │   │   ├── language_analyzer.py
│   │   │   ├── parser.py
│   │   │   ├── project_detector.py
│   │   │   ├── scanner.py
│   │   │   ├── security.py
│   │   │   └── web_analyzer.py
│   │   │
│   │   ├── core/
│   │   │   ├── auth.py
│   │   │   └── auth_dependency.py
│   │   │
│   │   ├── models/
│   │   │   └── models.py
│   │   │
│   │   ├── routes/
│   │   │   ├── analyze.py
│   │   │   ├── auth.py
│   │   │   ├── clean.py
│   │   │   ├── download.py
│   │   │   ├── merged_analysis_history.py
│   │   │   └── review.py
│   │   │
│   │   ├── services/
│   │   │   ├── ai_reviewer.py
│   │   │   ├── ai_review_runner.py
│   │   │   ├── analysis_service.py
│   │   │   ├── auth_service.py
│   │   │   ├── code_cleaner.py
│   │   │   ├── github_cleaner.py
│   │   │   ├── github_service.py
│   │   │   ├── project_cleaner.py
│   │   │   ├── quality_score.py
│   │   │   ├── reanalysis_service.py
│   │   │   ├── repository_scanner.py
│   │   │   ├── review_applier.py
│   │   │   ├── rule_engine.py
│   │   │   ├── text_cleaner.py
│   │   │   ├── zip_cleaner.py
│   │   │   └── zip_service.py
│   │   │
│   │   ├── database.py
│   │   └── main.py
│   │
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer/
│   │   │   ├── Navbar/
│   │   │   └── Sidebar/
│   │   │
│   │   ├── pages/
│   │   │   ├── Analysis/
│   │   │   ├── CodeCleaner/
│   │   │   ├── CodeReview/
│   │   │   ├── Dashboard/
│   │   │   ├── GitHubAnalysis/
│   │   │   ├── History/
│   │   │   ├── Issues/
│   │   │   ├── Login/
│   │   │   ├── NewAnalysis/
│   │   │   ├── Projects/
│   │   │   ├── Refactoring/
│   │   │   ├── Repository/
│   │   │   ├── Settings/
│   │   │   └── UploadRepository/
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── cleanerApi.js
│   │   │   └── githubApi.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── .gitignore
└── README.md

Runtime-generated uploads, local databases, environment files, caches, and build output are intentionally excluded from version control.

⚡ Quick Start

Prerequisites

Make sure you have:

Python 3.11+

Node.js 20+

npm

Git

An OpenAI API key for AI-powered review features

1. Clone the repository

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CodeLensAI

2. Create and activate the Python environment

Windows

cd backend

python -m venv venv
venv\Scripts\activate

macOS / Linux

cd backend

python3 -m venv venv
source venv/bin/activate

3. Install backend dependencies

If your project already contains a requirements.txt, run:

pip install -r requirements.txt

If the dependency file is not yet present, install the project's required packages according to the backend imports and then freeze the working environment:

pip freeze > requirements.txt

4. Configure environment variables

Create:

backend/.env

Example:

OPENAI_API_KEY=your_openai_api_key
DATABASE_URL=sqlite:///./codelens.db
SECRET_KEY=replace_with_a_long_random_secret

Never commit real API keys, tokens, passwords, or secrets.

5. Start the backend

From backend/:

uvicorn app.main:app --reload --port 8000

Backend:

http://127.0.0.1:8000

FastAPI documentation:

http://127.0.0.1:8000/docs

6. Start the frontend

Open a second terminal:

cd frontend
npm install
npm run dev

Vite will show the local frontend URL in the terminal.

7. Production build

cd frontend
npm run build
npm run preview

🔐 Environment Variables

Keep secrets outside Git.

Recommended .env pattern:

# AI
OPENAI_API_KEY=

# Application
SECRET_KEY=

# Database
DATABASE_URL=

# Optional GitHub integration
GITHUB_TOKEN=

Use .env.example as a safe template if you decide to add one to the repository.

🔄 Typical User Flow

                    ┌───────────────┐
                    │  Create/Login │
                    └───────┬───────┘
                            ↓
                    ┌───────────────┐
                    │   Dashboard   │
                    └───────┬───────┘
                            ↓
             ┌──────────────┴──────────────┐
             ↓                             ↓
      Upload Repository              GitHub Repository
             │                             │
             └──────────────┬──────────────┘
                            ↓
                    ┌───────────────┐
                    │    Analyze    │
                    └───────┬───────┘
                            ↓
             ┌──────────────┼──────────────┐
             ↓              ↓              ↓
          Issues         Quality         Security
                          Score           Checks
             └──────────────┼──────────────┘
                            ↓
                   ┌─────────────────┐
                   │   AI Review     │
                   └────────┬────────┘
                            ↓
              ┌─────────────┼─────────────┐
              ↓             ↓             ↓
           Clean         Refactor      Re-analyze
              └─────────────┼─────────────┘
                            ↓
                    ┌───────────────┐
                    │ Improved Code │
                    └───────────────┘

🧪 Development Workflow

A recommended development cycle:

Create Feature
     ↓
Run Frontend + Backend
     ↓
Test API / UI
     ↓
Run Analysis
     ↓
Verify Quality Score
     ↓
Test AI Review
     ↓
Test Cleaner / Refactoring
     ↓
Check History + Downloads
     ↓
Build Frontend
     ↓
Commit
     ↓
Push to GitHub

Before pushing:

git status
git diff

Then:

git add .
git commit -m "feat: improve code analysis workflow"
git push

🛡️ Security Notes

CodeLens AI processes source-code files, repository data, and AI-related configuration. Follow these rules:

Never commit .env.

Never hard-code API keys.

Never commit user-uploaded repositories.

Never commit local databases.

Validate uploaded archives before processing.

Restrict file types and upload sizes in production.

Keep authentication secrets server-side.

Avoid logging sensitive source code or credentials.

Review GitHub token permissions before enabling repository access.

Use HTTPS in production.

📈 Quality Philosophy

CodeLens AI separates deterministic analysis from AI assistance.

Deterministic layer

Used for repeatable checks such as:

code structure

parsing

complexity

security patterns

language detection

rule-based cleanup

project scanning

AI layer

Used for higher-level reasoning such as:

explaining issues

reviewing code quality

generating contextual suggestions

assisting refactoring decisions

This separation helps keep automated checks predictable while using AI where contextual reasoning is valuable.

🧩 Main Backend Modules

analyzer/

Responsible for understanding source code and project structure.

services/

Contains the main application logic, including analysis, AI review, cleaning, refactoring, GitHub workflows, scoring, and repository processing.

routes/

Contains API endpoints for authentication, analysis, cleaning, downloads, and reviews.

api/

Provides additional API modules for analysis, projects, history, GitHub workflows, and settings.

models/

Contains SQLAlchemy database models.

🎨 Frontend Pages

The React application contains dedicated experiences for:

Landing page

Product

Features

How It Works

Pricing

Contact

Login

Signup

Dashboard

Projects

New Analysis

GitHub Analysis

Code Cleaner

Code Review

Analysis Overview

Analysis Issues

AI Review

Refactoring

Project Overview

Repository

History

Downloads

Settings

The application uses React Router to organize these workflows into a single-page application.

🌐 API Development

The FastAPI application exposes interactive API documentation during development.

Start the backend:

uvicorn app.main:app --reload --port 8000

Then open:

http://127.0.0.1:8000/docs

Use the Swagger UI to inspect available endpoints, request schemas, and responses.

🐙 GitHub Integration

The project contains GitHub-specific API and service layers for repository-oriented workflows.

Typical flow:

GitHub Repository
       ↓
Repository Fetch / Scan
       ↓
Project Detection
       ↓
Source Analysis
       ↓
Issues + Quality Score
       ↓
AI Review / Cleaning

For production use, configure GitHub credentials through environment variables rather than hard-coding them.

📦 Upload & Processing

Uploaded projects should be treated as untrusted input.

The application contains dedicated services for:

ZIP handling

repository scanning

project cleaning

GitHub cleaning

code cleaning

file processing

Keep generated upload data outside Git using the included .gitignore.

🧭 Roadmap

Potential future improvements:

Add automated backend test coverage

Add frontend component tests

Add CI/CD with GitHub Actions

Add Docker / Docker Compose support

Add PostgreSQL production configuration

Add background job processing for large repositories

Add richer language-specific analyzers

Add configurable analysis rules

Add team / organization workspaces

Add pull-request review automation

Add repository comparison

Add historical quality-score charts

Add downloadable professional reports

Add production observability and structured logging

🤝 Contributing

Fork the repository.

Create a feature branch.

git checkout -b feature/your-feature

Make your changes.

Test frontend and backend behavior.

Review the diff.

git diff

Commit your changes.

git commit -m "feat: add your feature"

Push the branch.

git push origin feature/your-feature

Open a Pull Request.

📄 License

Add the project's chosen license here before publishing publicly.

Example:

MIT License

Do not claim a license that has not been selected for the project.

👨‍💻 Project

CodeLens AI

Analyze smarter. Review faster. Ship cleaner code.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:06B6D4,50:2563EB,100:7C3AED&height=120&section=footer&animation=fadeIn" alt="Animated footer" />

</div>
