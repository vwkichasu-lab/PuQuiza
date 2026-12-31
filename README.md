# PuQuiza

This is a local examination workflow demonstration. It includes a question bank,
bulk imports, draft publishing, theme settings, group schedules, a student sitting,
automatic marking and Excel/CSV results. The local demonstration
does not establish student or lecturer identity and must not be used for real
student records or public examinations.

## Start locally

Use Node.js 24 or newer.

    npm install
    npm run dev

Open http://127.0.0.1:3000/. In **Exam builder**, add your own questions, import
CSV questions or select from the question bank. Set **Quiz settings** and **Theme**,
then choose **Review and publish**. Use **Student roster** for bulk imports.
See [the PuQuiza guide](PUQUIZA_GUIDE.md) for the complete workflow.

The included `.env.local` enables the local demonstration. Data is saved in
`.data/portal.sqlite` unless `PUIT_DATA_DIR` is set. A separately provisioned
PostgreSQL database can be used by setting `DATABASE_URL`. The SQL migration
is in `migrations/001_portal.sql`.

The schedule uses the institutional timezone selected in Group schedules.
The start and end are fixed for the group. A late start has only the time
remaining in that window. Expired attempts are finalized when results or the
attempt are next requested.

## Functional checks

    npm run typecheck
    npm test
    npm run build

For the integration test, start a separate local server with a disposable
data directory, then set `PUIT_TEST_URL` to its loopback URL and run
`npm run test:workflow`. On PowerShell, for example

    $env:PUIT_DATA_DIR = ".data/test-run-new"
    npm run dev -- --hostname 127.0.0.1 --port 3001

In a second terminal

    $env:PUIT_TEST_URL = "http://127.0.0.1:3001"
    npm run test:workflow

The integration test replaces the demonstration workspace on that server.
Use a fresh test data directory. `node tests/local-capacity.mjs` runs the
local synthetic workload against the same disposable server. It changes
the test workspace and creates test attempts. Its default is 220 simulated
students, each saving 40 answers.

## Deployment status

The Vercel homepage provides a browser-local quiz authoring workspace with draft import, export, themes, question editing and an interactive author preview. Drafts are stored on the device and exported files contain answer keys.

A Neon PostgreSQL resource named puquiza-db has been provisioned and connected to the Vercel project. The hosted workspace does not yet use it for shared quiz data. Live student sittings, lecturer and student identity and access handling, shared publishing, and production capacity validation remain incomplete. Do not use the hosted workspace for real examinations or student records.
