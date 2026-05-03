const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, HeadingLevel, TextRun } = require('docx');

function bullet(text) {
  return new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 120 },
  });
}

function narrative(text) {
  return new Paragraph({
    spacing: { after: 220 },
    children: [new TextRun(text)],
  });
}

function phase(title) {
  return new Paragraph({
    text: title,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 160 },
  });
}

async function main() {
  const today = new Date().toLocaleDateString();
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: 'Al Akhawayn University',
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            text: 'School of Science and Engineering',
            spacing: { after: 120 },
          }),
          new Paragraph({
            text: 'Department of Computer Science',
            spacing: { after: 320 },
          }),
          new Paragraph({
            text: 'Final Project Report',
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: 'Makeup Session Management System',
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 360 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Prepared by: ', bold: true }), new TextRun('Anas Dehhaoui')],
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Submitted to: ', bold: true }), new TextRun('Course Instructor')],
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Course: ', bold: true }), new TextRun('Database Systems Project')],
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Academic Year: ', bold: true }), new TextRun('2025-2026')],
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Date: ', bold: true }), new TextRun(today)],
            spacing: { after: 400 },
          }),
          new Paragraph({
            text: '---',
            spacing: { after: 260 },
          }),

          new Paragraph({
            text: 'Recap: From start to finish',
            heading: HeadingLevel.HEADING_1,
          }),
          narrative(
            'This document is a chronological recap of how the Makeup Session Management project evolved from an existing web application into a fully database-backed, demo-ready system aligned with the final course schema and dataset.'
          ),

          phase('Phase 1 — Where we started'),
          narrative(
            'The frontend and backend already lived together under the projectweb folder: a React (Vite) client and an Express API using node-postgres. Earlier coursework artifacts also existed at the repository root, including an older schema (schema_postgresql.sql) and split seed scripts, alongside the final deliverables schema_final.SQL and final_aui_data.SQL.'
          ),

          phase('Phase 2 — What we set out to accomplish'),
          narrative(
            'The goal was twofold: first, connect the running API to PostgreSQL in a reliable way; second, restructure the database layer around the authoritative final schema and seed data so the application no longer depended on legacy tables or sample data.'
          ),

          phase('Phase 3 — Technical discovery (backend vs final SQL)'),
          narrative(
            'We reviewed the API routes for authentication, makeup sessions, and notifications. The SQL joins and table names already matched the entities defined in schema_final.SQL (for example users, roles, makeup_sessions, approvals, confirmations, and notifications). That meant the main integration risk was operational—database connectivity, credentials, and repeatable loading of the final dataset—rather than rewriting large parts of the query layer.'
          ),

          phase('Phase 4 — Database connection and configuration'),
          narrative(
            'Hardcoded database settings were replaced with environment-driven configuration (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD). A .env.example file documents the expected variables, and dotenv loading was wired in so both the API process and the database reset utility read projectweb/.env automatically. This makes local setup and future deployment much clearer and avoids committing secrets.'
          ),

          phase('Phase 5 — One-command migration to the final schema and data'),
          narrative(
            'A dedicated reset script was added to drop the known application tables in dependency-safe order, then execute schema_final.SQL followed by final_aui_data.SQL. An npm script (db:reset) wraps this so anyone can rebuild the database from the canonical SQL files in a single step. After running it, PostgreSQL reflects exactly the intended final model and realistic AUI-oriented seed content.'
          ),

          phase('Phase 6 — Authentication aligned with demo testing'),
          narrative(
            'Login was updated from a fixed demo password to a predictable rule suitable for classroom demos: lastname+123, where the last name is taken from the user full_name in the database (with common titles like Dr. stripped). Two additional student accounts were inserted into final_aui_data.SQL so specific test emails could be used during demos. The database was reseeded after those changes.'
          ),

          phase('Phase 7 — End-to-end verification against real HTTP flows'),
          narrative(
            'We validated the integration by exercising the same paths the web client uses: health check, login for student/instructor/admin roles, role-gated session creation, administrative approval, student confirmation, session detail retrieval, and notification endpoints. These checks confirmed that constraints, joins, and role logic behave as expected when backed by the final seeded database.'
          ),

          phase('Phase 8 — Reporting and packaging for submission'),
          narrative(
            'A written report was generated in Word format to document the integration story. Separately, a clean folder layout (project_demo_github) was assembled for GitHub: application code under webapp, canonical SQL under database, legacy SQL preserved under legacy_sql, plus a short README and .gitignore so the repository stays small and professional without bundling node_modules.'
          ),

          phase('Where the project stands now'),
          narrative(
            'The system is now coherent end-to-end: PostgreSQL holds the final schema and seed data, the Express API reads and writes through that model, and the React client can drive real workflows during a demo. Resetting the database is repeatable, configuration is explicit, and the repository layout is suitable for submission and version control.'
          ),

          new Paragraph({
            text: 'Appendix A — Commands used for a full demo run',
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200 },
          }),
          bullet('From webapp folder: npm install'),
          bullet('Copy .env.example to .env and set PostgreSQL credentials.'),
          bullet('npm run db:reset'),
          bullet('npm run start:backend'),
          bullet('npm run dev:frontend'),

          new Paragraph({
            text: 'Appendix B — Primary files touched during integration',
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200 },
          }),
          bullet('webapp/server/db.js — pooled PostgreSQL connection from environment variables.'),
          bullet('webapp/server/env.js — loads .env for local development.'),
          bullet('webapp/server/index.js — Express app entry.'),
          bullet('webapp/server/routes/auth.js — login and password rule implementation.'),
          bullet('webapp/server/resetDatabase.js — drops old tables and applies final SQL scripts.'),
          bullet('webapp/server/smokeTest.js — optional automated API smoke checks.'),
          bullet('database/schema_final.SQL and database/final_aui_data.SQL — canonical schema and seed (also at repo root in the original workspace).'),
        ],
      },
    ],
  });

  const outputPath = path.resolve(__dirname, '..', '..', 'Final_Project_Report_DB_WebApp.docx');
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log(outputPath);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
