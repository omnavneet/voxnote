# VoxNote

An AI-powered note-taking application that helps users organize, search, and interact with their notes using semantic search and AI.

## Features

* Secure user authentication with AWS Cognito
* Create, manage, and organize notes
* AI-powered semantic search using vector embeddings
* Contextual retrieval to find information based on meaning, not just keywords
* AI-generated note summarization
* User-scoped data and search results for secure isolation

## Tech Stack

**Frontend:** Next.js
**Backend:** Node.js
**Database:** DynamoDB
**Authentication:** AWS Cognito
**Vector Database:** Pinecone
**AI:** Groq and MiniLM

## How It Works

1. Users create and store notes securely.
2. Notes are converted into vector embeddings using MiniLM.
3. Embeddings are stored in Pinecone for semantic retrieval.
4. When a user searches, VoxNote retrieves the most relevant notes based on meaning and context.
5. AI-powered features can summarize and surface relevant information from the user's notes.

## Architecture

```text
Next.js Frontend
       │
       ▼
Node.js Backend
       │
       ├── AWS Cognito → Authentication
       │
       ├── DynamoDB → Note & User Data
       │
       ├── Groq → AI Features
       │
       ├── MiniLM → Embeddings
       │
       └── Pinecone → Vector Search
```

## Key Highlights

* Built **10+ REST APIs** for core application workflows.
* Implemented semantic search using **MiniLM embeddings and Pinecone vector search**.
* Designed user-scoped data models and retrieval to ensure users access only their own notes.
* Added AI-powered summarization and contextual retrieval to reduce manual search effort.

## Getting Started

### Prerequisites

* Node.js
* npm
* AWS Cognito configuration
* Groq API key and model
* Pinecone API key

### Installation

Install dependencies in both `backend` and `frontend` with `npm install`. Copy `backend/.env.example` to `backend/.env` and fill in the required values. Set `NEXT_PUBLIC_API_URL` in the frontend environment.

Run `npm run dev` in each directory.

## Future Improvements

* Conversational AI over personal notes
* Improved retrieval and ranking
* Document and file uploads
* Note sharing and collaboration
* Advanced AI agents for knowledge management

Sign in to access the dashboard at /app. Each saved note has its own page at /app/notes/<noteId>.

## Production configuration

Keep your existing AWS, Cognito, Pinecone and Supabase settings. Set `GROQ_API_KEY` and `GROQ_MODEL` on the backend and redeploy. Use the exact [chat model ID](https://console.groq.com/docs/models) available to your Groq account.

Summaries and quizzes send the supplied note text to Groq. Note Q&A sends the question and matching passages from Pinecone. Embeddings still use MiniLM.

See backend/.env.example for the variable names. The frontend uses NEXT_PUBLIC_API_URL for the backend URL.
