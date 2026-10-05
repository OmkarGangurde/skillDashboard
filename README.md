# 🧠 SkillDash: AI-Powered Autonomous Learning Engine

![SkillDash Cover](https://github.com/user-attachments/assets/cover-image-placeholder.png) <!-- Update this with an actual screenshot when uploading to GitHub -->

**[🚀 Live Demo](https://skill-dashboard-ashy.vercel.app/dashboard)**

SkillDash is a full-stack, AI-driven learning platform designed to accelerate skill mastery through dynamic curriculum generation and intelligent spaced repetition. Instead of relying on static courses, users input a high-level goal, and the platform autonomously architectures a complete learning roadmap, tracks execution, and schedules reviews based on retention algorithms.

---

## 🌟 Key Features

* **🤖 AI Curriculum Architect:** Enter a goal (e.g., "Master Machine Learning"), and the AI (Google Gemini 3.6 Flash) automatically breaks it down into structured Domains, Skills, and Sub-skills, ordered by difficulty.
* **📅 Dynamic Daily Task Generation:** The AI Coach generates highly personalized daily study tasks based on your current mastery scores and time constraints.
* **🔁 Spaced Repetition Engine:** A built-in review system continuously monitors your learning velocity and automatically schedules weak skills for review before you forget them.
* **📊 Advanced Analytics Dashboard:** Visualizes your Learning Velocity, Focus Quality, Accuracy Trends, and a dynamic Weekly Scorecard.
* **💬 Interactive AI Coach:** Report your progress naturally via a chat interface. The AI parses your message, updates your database progress in real-time, and calculates mastery boosts.
* **✨ Modern, Premium UX:** Built with Tailwind CSS, shadcn/ui, and Framer Motion for beautiful, responsive micro-animations and loading states.

## 🛠️ Tech Stack

* **Framework:** [Next.js 14](https://nextjs.org/) (App Router, React Server Components)
* **Language:** [TypeScript](https://www.typescriptlang.org/)
* **Database & ORM:** [PostgreSQL](https://www.postgresql.org/) (hosted on Neon) with [Prisma](https://www.prisma.io/)
* **AI Integration:** [Vercel AI SDK](https://sdk.vercel.ai/) & Google Generative AI (Gemini)
* **Styling & UI:** [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [Framer Motion](https://www.framer.com/motion/), [Recharts](https://recharts.org/)
* **Deployment:** [Vercel](https://vercel.com/) (Edge caching with `revalidatePath` for real-time synchronization)

---

## 🚀 Getting Started (Local Development)

### 1. Clone the repository
```bash
git clone https://github.com/OmkarGangurde/skillDashboard.git
cd skillDashboard
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Environment Variables
Create a `.env` file in the root directory and add the following keys:
```env
# Your PostgreSQL connection string (e.g., Neon DB)
DATABASE_URL="postgres://user:password@host/db?sslmode=require"

# Google Gemini API Key
GEMINI_API_KEY="your_api_key_here"
```

### 4. Setup the Database
Generate the Prisma client and push the schema to your database:
```bash
npx prisma generate
npx prisma db push
```

### 5. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 👨‍💻 Author

**Omkar Gangurde**
* [LinkedIn](https://www.linkedin.com/in/omkargangurde) *(Make sure to link your actual profile!)*
* [Portfolio](https://skill-dashboard-ashy.vercel.app/dashboard)
