# Security policy

## Reporting

Report vulnerabilities privately to **shubham.meghani.work@gmail.com**. Include affected routes, role requirements, reproduction steps, impact, and a safe mitigation. Do not include employee records, access tokens, refresh tokens, database exports, or SMTP credentials.

## Credential handling

The API requires distinct JWT secrets of at least 32 random characters. The seed command requires an explicitly configured administrator password. Do not publish `.env` files or use the sample placeholders as live secrets.

## Data protection

Attendance, leave, employee, and audit records are sensitive. Enforce access on the server and in the database, minimize logs, and keep the GitHub Pages demo isolated from production records.
