# BuildOn — Student Project Memory Platform

BuildOn is a professional student-led initiative platform designed to transform flat project lists into a connected knowledge ecosystem. It helps students discover "Innovation Gaps," explore related ideas through a high-fidelity Knowledge Graph, and identify similar projects using NLP-based similarity matching.

## 🚀 Key Features

- **Knowledge Graph**: A physics-based, interactive visualization using Cytoscape.js that maps relationships between Projects, Problems, Approaches, Insights, and Open Questions.
- **Innovation Gap Finder**: A specialized analysis tool that identifies recurring campus problems that haven't been successfully solved yet.
- **Project Explorer & Leaderboard**: Real-time search, category filtering, and a gamified impact ranking system with badges.
- **Similarity Matching**: Automated keyword extraction and overlap analysis to suggest related projects on every detail page.
- **Student Profiles**: Dynamic profiles showcasing personal impact scores, legacy scores, and contribution timelines.
- **Supabase Integration**: Fully backend-integrated with Supabase Auth and PostgreSQL for real-time data persistence.

## 🛠️ Technology Stack

- **Frontend**: Vanilla HTML5, CSS3 (Modern variables and Glassmorphism), JavaScript (ES6+).
- **Backend**: Supabase (PostgreSQL database, Row Level Security, and Authentication).
- **Visualization**: Cytoscape.js for the Knowledge Graph.
- **NLP**: Custom keyword-based text similarity matching.

## 📦 Submission Package Contents

Your submission folder contains:
- **/js**: Modular JavaScript files for components, authentication, and core logic.
- **/data**: Cached project datasets and student information.
- **index.html & UI Files**: All platform pages (Explorer, Gaps, Graph, Profile, etc.).
- **buildon_full_demo.webp**: A 1-minute full platform demonstration video.
- **supabase_schema.sql**: Initial database schema for projects and students.
- **knowledge_graph_schema.sql**: Graph database extension for the idea ecosystem.

## ⚙️ Setup Instructions

### 1. Database Setup
1. Log in to your [Supabase Dashboard](https://supabase.com).
2. Open the **SQL Editor**.
3. Execute `supabase_schema.sql` to set up the core tables.
4. Execute `knowledge_graph_schema.sql` to set up the graph ecosystem and RLS policies.

### 2. Configuration
Ensure your Supabase project URL and Anon Key are correctly set in `js/supabaseClient.js`.

### 3. Local Execution
Run the project using any local HTTP companion server. For example, using Node.js:
```bash
npx http-server . -p 8080
```
Then navigate to `http://localhost:8080` in your browser.

---
*Created as part of the BuildOn Student Achievement Initiave.*
