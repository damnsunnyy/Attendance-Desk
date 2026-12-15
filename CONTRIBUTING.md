# Contributing

This project handles attendance, leave balances, employee identities, and audit history. Changes must preserve authorization boundaries and transactional data integrity.

## Local checks

```bash
npm ci
npm run check:server
npm run build
```

For database changes, add a forward-only SQL migration and verify it against a clean PostgreSQL database. Do not edit an already-applied migration.

## Security requirements

- Keep JWT access and refresh secrets distinct and at least 32 random characters.
- Never commit `.env`, database dumps, employee records, or SMTP credentials.
- Keep password hashes with bcrypt and avoid logging credentials or tokens.
- Enforce roles and ownership on the server; frontend visibility is not authorization.
- Preserve transactions for leave approvals, balance deductions, and other multi-row updates.
- Do not use the GitHub Pages demo for real employee records; it is sample data only.

## Pull requests

Describe the affected roles, API endpoints, migration impact, validation performed, and any security implications.
