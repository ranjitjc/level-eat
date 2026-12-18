# Brief 55: general-purpose, Stop processes on ports 5432, 3000, 5173, 5174

The owner asked to stop whatever is using local ports 5432, 3000, 5173 and 5174 on this Mac, so the Phase 1 apps and database can use them.

1. For each port, find what is listening (lsof -nP -iTCP:<port> -sTCP:LISTEN). Record process name, PID, command and owner. If a Docker container publishes the port, identify it (docker ps).
2. Stop only those listeners: for a container, docker stop (never rm, never remove volumes); for a service managed by brew services or launchd, stop it (don't uninstall, disable permanently or edit its config); otherwise kill with the default signal (TERM). Use SIGKILL only if it doesn't exit after 10 seconds. Never kill Docker Desktop itself, its proxy process, system processes or another user's process, and don't use sudo: report those instead.
3. Check each port again after 10 seconds. If something restarted, report it; don't disable it.

Another agent (test author) is writing files under e2e/; if a listener is clearly a process it started, leave it and say so.

Delete nothing: no files, containers, volumes, images or data. Don't edit the repo. Reply with one line per port: what was there, what you did, free or not.
