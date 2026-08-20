::: {align="center"}

⚡ CodeLensAI

AI-Powered Code Review, Static Analysis & Intelligent Refactoring

<p>

<strong>{=html}Understand your codebase. Detect issues. Review with
AI. Clean your code. Improve with confidence.</strong>{=html}

</p>

<p>

<img src="https://img.shields.io/badge/AI-Code%20Review-7C3AED?style=for-the-badge&logo=openai&logoColor=white" alt="AI Code Review">{=html}
<img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">{=html}
<img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=111827" alt="React">{=html}
<img src="https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">{=html}

</p>

<p>

<img src="https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?style=flat-square&logo=openai&logoColor=white" alt="OpenAI">{=html}
<img src="https://img.shields.io/badge/SQLAlchemy-ORM-D71F00?style=flat-square&logo=sqlalchemy&logoColor=white" alt="SQLAlchemy">{=html}
<img src="https://img.shields.io/badge/Vite-Frontend%20Tooling-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">{=html}

</p>

<br>{=html}

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&size=22&duration=2800&pause=900&color=7C3AED&center=true&vCenter=true&width=720&lines=Static+Analysis+%2B+AI+Review;Security+%2B+Complexity+Insights;GitHub+Repository+Analysis;AI-Powered+Code+Suggestions;Clean+%E2%86%92+Apply+%E2%86%92+Re-analyze" alt="Animated CodeLensAI tagline">{=html}
:::

✨ What is CodeLensAI?

CodeLensAI is a full-stack developer tool that combines
deterministic static analysis with AI-powered semantic code review.

Instead of relying only on an LLM, the platform first inspects a
codebase using scanners, parsers, complexity checks, security rules,
comment analysis, and project detection. An AI reviewer can then add
higher-level reasoning, explain problems, and suggest improvements.

The goal is simple:

Give developers one place to understand code quality, discover
issues, get AI suggestions, apply improvements, and re-check the
result.

🧠 Why combine Static Analysis + AI?

Static Analysis              AI Review

Fast and deterministic       Context-aware reasoning
Rule and structure based     Understands intent and patterns
Complexity metrics           Explains why code can be improved
Security pattern detection   Suggests alternative implementations
Repeatable scoring           Semantic review of maintainability

Together:

                 ┌─────────────────────────┐
                 │       Source Code        │
                 └────────────┬────────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
      ┌───────▼────────┐             ┌────────▼────────┐
      │ Static Engine  │             │   AI Reviewer   │
      │                │             │                 │
      │ Scanner        │             │ OpenAI          │
      │ Parser         │             │ Semantic Review │
      │ Complexity     │             │ Suggestions     │
      │ Security       │             │ Explanations    │
      │ Comments       │             │                 │
      └───────┬────────┘             └────────┬────────┘
              │                               │
              └───────────────┬───────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   Review Result   │
                    │   + Quality Score │
                    └───────────────────┘

🚀 Core Features

🔍 Project Analysis

Scan uploaded projects and source files.

Detect supported languages and project technologies.

Ignore common generated/dependency directories.

Aggregate project-wide metrics.

🛡️ Security Analysis

Detect security-related patterns using static rules.

Report severity, location, and recommendations.

Keep security findings separate from AI-generated findings.

📊 Complexity & Quality Score

Estimate code complexity.

Count functions and analyzed files.

Track detected issues.

Calculate a deterministic 0--100 quality score.

🤖 AI Code Review

Review source code with OpenAI.

Identify bugs, security concerns, performance problems, duplication,
maintainability issues, and bad practices.

Return structured review findings.

Generate suggested code and explain why it is better.

🧹 Code Cleaner

Clean and format supported source code.

Validate cleaned Python code.

Use formatting tooling where supported.

🔧 Apply AI Suggestions

Map an AI suggestion back to a source file.

Apply a suggested code change.

Re-analyze the project after changes.

🔄 Re-analysis

Analyze
   ↓
Find Issue
   ↓
AI Suggestion
   ↓
Apply Fix
   ↓
Re-analyze
   ↓
Compare New Result

🐙 GitHub Analysis

Accept a GitHub repository URL.

Clone the repository into a temporary workspace.

Reuse the same analysis pipeline.

Produce project analysis results.

📁 History & Project Data

Persist users, projects, analyses, issues, and AI review findings
through SQLAlchemy models.

Keep analysis data associated with projects.

🏗️ Architecture

flowchart TD
    A[React Frontend] --> B[FastAPI API]
    B --> C[Project Scanner]
    B --> D[GitHub Service]
    C --> E[Language & Project Detection]
    E --> F[Static Analysis Engine]
    F --> G[Parser]
    F --> H[Complexity Analyzer]
    F --> I[Security Analyzer]
    F --> J[Comment Analyzer]
    G --> K[Analysis Service]
    H --> K
    I --> K
    J --> K
    K --> L[Quality Score]
    B --> M[AI Reviewer]
    M --> N[OpenAI GPT-4o-mini]
    N --> M
    M --> O[AI Review Issues]
    O --> P[Review Applier]
    P --> Q[Re-analysis Service]
    Q --> K
    K --> R[SQLAlchemy / Database]
    O --> R
    R --> A

🧩 Tech Stack

Frontend

React

React Router

React Icons

Vite-compatible frontend structure

CSS-based page/component styling

Backend

Python

FastAPI

Pydantic

SQLAlchemy

python-dotenv

python-jose

bcrypt

OpenAI SDK

Static Analysis

Python ast

Regular expressions

Language-specific heuristics

File/project scanning

Complexity analysis

Security rules

Comment analysis

AI

OpenAI API

gpt-4o-mini

Data

SQLAlchemy ORM

Relational database configured through DATABASE_URL

📂 Project Structure

ai code review/
│
├── app/
│   ├── analyzer/
│   │   ├── comments.py
│   │   ├── complexity.py
│   │   ├── language_analyzer.py
│   │   ├── parser.py
│   │   ├── project_detector.py
│   │   ├── scanner.py
│   │   ├── security.py
│   │   └── web_analyzer.py
│   │
│   ├── api/
│   │   ├── analysis.py
│   │   ├── github.py
│   │   ├── projects.py
│   │   └── upload.py
│   │
│   ├── core/
│   │   └── config.py
│   │
│   ├── models/
│   │   └── models.py
│   │
│   ├── routes/
│   │   ├── analyze.py
│   │   ├── auth.py
│   │   ├── clean.py
│   │   ├── download.py
│   │   └── review.py
│   │
│   ├── services/
│   │   ├── ai_reviewer.py
│   │   ├── analysis_service.py
│   │   ├── auth_service.py
│   │   ├── code_cleaner.py
│   │   ├── github_service.py
│   │   ├── quality_score.py
│   │   ├── reanalysis_service.py
│   │   ├── repository_scanner.py
│   │   ├── review_applier.py
│   │   └── zip_service.py
│   │
│   ├── database.py
│   └── main.py
│
├── src/
│   ├── components/
│   │   ├── Button/
│   │   ├── CodeEditor/
│   │   ├── Footer/
│   │   ├── Navbar/
│   │   └── Sidebar/
│   │
│   ├── pages/
│   │   ├── Analysis/
│   │   ├── CodeCleaner/
│   │   ├── CodeReview/
│   │   ├── Dashboard/
│   │   ├── GitHubAnalysis/
│   │   ├── Issues/
│   │   ├── NewAnalysis/
│   │   ├── ProjectOverview/
│   │   ├── Projects/
│   │   ├── Repository/
│   │   ├── Settings/
│   │   ├── UploadRepository/
│   │   └── Landing Page/
│   │
│   ├── assets/
│   ├── services/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md

🔬 Analysis Pipeline

The static analysis pipeline follows a clear sequence:

1. Receive project
       ↓
2. Extract / clone repository
       ↓
3. Detect project type & languages
       ↓
4. Scan source files
       ↓
5. Analyze each file
       ├── Parse structure
       ├── Estimate complexity
       ├── Check security rules
       └── Inspect comments
       ↓
6. Aggregate project metrics
       ↓
7. Calculate quality score
       ↓
8. Store analysis
       ↓
9. Display results

📈 Quality Score

The current project quality score is deterministic, not an
AI-generated score.

The scoring model starts from:

100

and applies penalties based on detected problems.

Conceptually:

Quality Score
    =
100
- Security Penalty
- Complexity Penalty
- General Issue Penalty

The score is finally constrained to the range:

0 ───────────────────────────── 100
Poor                           Excellent

This makes the main project score repeatable for the same analyzed
codebase.

Important: the AI review has its own qualitative assessment. It
should not be confused with the deterministic 0--100 project quality
score.

🤖 AI Review Pipeline

Source Code
    ↓
AI Review Prompt
    ↓
OpenAI API
    ↓
GPT-4o-mini
    ↓
Structured JSON
    ↓
Validation
    ↓
AI Review Issues
    ↓
Suggested Fix
    ↓
Apply Suggestion
    ↓
Re-analysis

AI findings can contain:

Category

Severity

Line number

Title

Problem

Reason

Current code

Suggested code

Why the suggestion is better

⚙️ Installation

1. Clone the repository

git clone <your-repository-url>
cd "ai code review"

2. Create a Python virtual environment

Windows

python -m venv venv
venv\Scripts\activate

macOS / Linux

python3 -m venv venv
source venv/bin/activate

3. Install backend dependencies

pip install -r requirements.txt

4. Configure environment variables

Create a .env file:

OPENAI_API_KEY=your_openai_api_key
DATABASE_URL=sqlite:///./codelensai.db

Never commit real API keys or secrets to Git.

5. Start the backend

From the project root:

uvicorn app.main:app --reload

Backend:

http://127.0.0.1:8000

FastAPI documentation:

http://127.0.0.1:8000/docs

💻 Frontend Setup

The uploaded project snapshot contains the React source tree but does
not include a package.json. Before running the frontend,
create/restore the project's frontend package configuration and install
its dependencies.

Typical development dependencies include:

npm install
npm run dev

The frontend is designed around:

React

React Router

React Icons

Vite

🔐 Environment Variables

Variable                                  Required Purpose

OPENAI_API_KEY                 Yes for AI review OpenAI authentication

DATABASE_URL                                 Yes SQLAlchemy database
connection

Example:

OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
DATABASE_URL=sqlite:///./codelensai.db
SECRET_KEY=change-this-in-production

🔒 Security Notes

For production deployment:

Never commit .env.

Never expose OPENAI_API_KEY to the React frontend.

Use a strong secret key.

Validate uploaded ZIP files.

Keep temporary extraction directories isolated.

Restrict file paths when applying code changes.

Use proper password hashing.

Add authentication/authorization checks to protected APIs.

Configure production CORS explicitly.

Add rate limiting for AI endpoints.

Log errors without leaking secrets.

🧪 Development Workflow

┌──────────────┐
│ Upload/Repo  │
└──────┬───────┘
       ↓
┌──────────────┐
│   Analyze    │
└──────┬───────┘
       ↓
┌──────────────┐
│ Review Issues│
└──────┬───────┘
       ↓
┌──────────────┐
│   AI Review  │
└──────┬───────┘
       ↓
┌──────────────┐
│ Apply Fix    │
└──────┬───────┘
       ↓
┌──────────────┐
│ Re-analyze   │
└──────────────┘

🧱 Key Backend Modules

Module                    Responsibility

main.py                 FastAPI application entry point
database.py             Database engine/session
models.py               SQLAlchemy models
scanner.py              Source-file discovery
project_detector.py     Language/framework detection
parser.py               Code structure analysis
complexity.py           Complexity estimation
security.py             Security pattern detection
comments.py             Comment/TODO analysis
language_analyzer.py    Language-specific analyzer routing
analysis_service.py     End-to-end static analysis
quality_score.py        Deterministic score calculation
ai_reviewer.py          OpenAI-powered review
review_applier.py       Applies AI suggestions
reanalysis_service.py   Runs analysis again after changes
code_cleaner.py         Code cleaning/formatting
github_service.py       GitHub repository handling
zip_service.py          ZIP handling
auth_service.py         Authentication logic

🎯 Design Philosophy

CodeLensAI follows three principles:

01 --- Deterministic first

Use traditional analysis for measurable signals such as:

complexity

file counts

security patterns

structural findings

02 --- AI where reasoning matters

Use an LLM for:

contextual review

explanation

maintainability feedback

suggested improvements

03 --- Verify after fixing

A suggestion is not considered the end of the workflow.

Detect → Explain → Fix → Re-analyze

🗺️ Future Improvements

Potential production enhancements:

Complete frontend package configuration

Strong JWT/session authentication

Role-based access control

More language parsers

AST-based JavaScript/TypeScript analysis

More security rules

Test coverage analysis

GitHub OAuth integration

Pull-request review automation

Diff-based AI review

Score history and trend charts

Background analysis jobs

Redis/Celery-style task processing

Docker deployment

CI/CD integration

Automated regression tests

🌟 Project Vision

CodeLensAI aims to move code review from:

"Find something wrong."

to:

"Find it → Explain it → Fix it → Verify it."

That combination of static analysis, AI reasoning, code
transformation, and re-analysis is the core idea behind the platform.

::: {align="center"}

⚡ CodeLensAI

AI-powered visibility for modern codebases.

<p>

<sub>{=html}Built with React • FastAPI • SQLAlchemy •
OpenAI</sub>{=html}

</p>

:::