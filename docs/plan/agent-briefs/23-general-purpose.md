# Brief 23: general-purpose, Log agent input briefs

Goal: the owner wants the input given to every sub-agent in this session logged in the repo, not only the assignment and result.

Repo: /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff.

Source: each agent's transcript is at /private/tmp/claude-501/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545/tasks/<agentId>.output (JSONL). The brief is the first user message. Extract only that message with a script, verbatim; don't read the rest of the transcripts into your context. Keep your script in your scratchpad, not the repo. If a brief carries harness-added text (system reminders), leave that out and keep only the task prompt. Don't include any personal email address or secret.

Row number : agentId
1 aa0c08e6a50184812
2 a8a7b9286be047684
3 a7a5620439cdab499
4 ad1d9742d79cde878
5 a3c903772fbb3e1b7
6 a5dbfc7d41d679df3
7 a5aee2f86b7231ce9
8 a89afc99b906a5c9b
9 a01c8cb2e43b48e8f
10 a6da53d13c71250a2
11 a23444e9eca5aa703
12 acf28e4e3697efd39
13 a6aa2344138b88b3a
14 ae99d7798ebf3cc50
15 acc3de939225d3c94
16 a065d95bfe61af8b4
17 aaafc93b55c125d49
18 afadeb92f254cfc34
19 a65f956086b283a95
20 ae72060e9ffb29249
21 a9a8c13c98b4cf78b
22 a735deeeedbc90cf0
23 this run (your own brief)

Create:
1. docs/plan/agent-briefs/NN-<agent>.md for each row (NN = two digits): a one-line title, then the brief verbatim. Agent names are in docs/plan/agent-log.md.
2. In docs/plan/agent-log.md: add an "Input" column linking each row to its brief file; set row 20 to "Done: 90c2859, fb43432, 6017496, pushed"; add row 22 (requirements | Apply QA fixes and owner answers | Running | docs/reviews/define/02-requirements-fixes.md) and row 23 (general-purpose | Log agent input briefs | Done | docs/plan/agent-briefs/); update the header to say every assignment's input, result and report are recorded.

If a transcript is missing or you aren't permitted to read it, don't reconstruct the brief from memory or work around it: mark that row "brief not available" and tell me why.

Constraints: edit nothing else (another agent is writing docs/requirements/). Do not commit, push or delete anything.

Reply in five lines or fewer: how many briefs were saved and any missing.
