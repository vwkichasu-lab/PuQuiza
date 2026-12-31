# Functional test results

The following checks were run on the local Windows workspace.

| Check | Result |
| --- | --- |
| TypeScript | Passed |
| Production webpack build | Passed |
| Unit tests | 7 passed |
| Local workflow integration | Passed |
| Excel and CSV export in workflow test | Passed |
| OpenCode CSV utility tests | 2 passed |

The workflow test covers scheduled access, one recorded attempt, saved
answers, a fixed deadline on resume, scoring, repeat submission and exports.

## Local capacity simulation

The synthetic workload started 220 students together. Each student saved
40 answers and submitted. The final run recorded 220 starts, 8,800 saved
answers, 220 submissions and zero errors. Elapsed time was 80 seconds.
The measured 95th-percentile request latency was 2,599 ms.

The first run had seven SQLite lock errors. Local database handling was
adjusted and the final run passed.

This is a local SQLite test. It does not establish Vercel or PostgreSQL
production capacity. The test compressed the answer activity into a burst
and did not simulate a full 20-minute sitting.

No vulnerability assessment was performed.
