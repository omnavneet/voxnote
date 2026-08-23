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
**AI:** Gemini API

## How It Works

1. Users create and store notes securely.
2. Notes are converted into vector embeddings using Gemini.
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
       ├── Gemini API → Embeddings & AI Features
       │
       └── Pinecone → Vector Search
```

## Key Highlights

* Built **10+ REST APIs** for core application workflows.
* Implemented semantic search using **Gemini embeddings and Pinecone vector search**.
* Designed user-scoped data models and retrieval to ensure users access only their own notes.
* Added AI-powered summarization and contextual retrieval to reduce manual search effort.

## Getting Started

### Prerequisites

* Node.js
* npm
* AWS Cognito configuration
* Gemini API key
* Pinecone API key

### Installation

```bash
git clone <your-repository-url>
cd voxnote
npm install
```

Create a `.env` file and configure the required environment variables:

```env
GEMINI_API_KEY=
PINECONE_API_KEY=
AWS_COGNITO_REGION=
AWS_COGNITO_USER_POOL_ID=
AWS_COGNITO_CLIENT_ID=
```

Start the application:

```bash
npm run dev
```

## Future Improvements

* Conversational AI over personal notes
* Improved retrieval and ranking
* Document and file uploads
* Note sharing and collaboration
* Advanced AI agents for knowledge management
