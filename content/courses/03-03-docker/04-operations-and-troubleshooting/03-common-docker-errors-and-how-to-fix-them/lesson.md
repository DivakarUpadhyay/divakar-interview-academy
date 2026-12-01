---
title: Common Docker errors and how to fix them
slug: common-docker-errors-and-how-to-fix-them
grade: Intermediate
priority: High
---

These are the errors people hit most when containerising .NET apps, with the usual cause and fix.

**Container exits with code 137.** The process was killed with SIGKILL, almost always because it ran out of memory (`docker inspect api` shows `"OOMKilled": true`), or because `docker stop` timed out. Raise the memory limit (`--memory 1g`), find the leak with `dotnet-counters`, or lengthen the stop timeout.

**"Bind for 0.0.0.0:8080 failed: port is already allocated".** Another container or a local process already uses that host port. Find it with `docker ps` (or `netstat -ano | findstr :8080` on Windows), stop it, or map a different host port: `-p 8081:8080`.

**The app works inside the container but the browser can't reach it.** Check the mapping goes to the port the app listens on. Since .NET 8 the images listen on 8080, so old `-p 80:80` mappings stop working. The app must also listen on `0.0.0.0`, not `localhost`, inside the container.

**"Cannot connect to SQL Server" from the API container.** Inside Compose, use the service name as the server (`Server=sql`), not `localhost`: `localhost` inside a container means the container itself. From your host machine, `localhost,1433` is correct. Also add `TrustServerCertificate=True` for the self-signed certificate in development.

**"exec /entrypoint.sh: no such file or directory" although the file exists.** The script was saved with Windows (CRLF) line endings, so Linux looks for `/bin/sh\r`. Convert it to LF (in VS Code, click "CRLF" in the status bar) and add `*.sh text eol=lf` to `.gitattributes`.

**"exec format error".** The image was built for a different CPU architecture, for example arm64 on an Apple Silicon Mac, then run on an amd64 server. Build for the target: `docker build --platform linux/amd64 .`

**"Permission denied" writing to a volume.** The .NET 8+ images can run as the non-root `app` user (UID 1654, `USER $APP_UID`), which can't write to folders owned by root. Give that user ownership of the folder in the Dockerfile (`RUN mkdir /data && chown $APP_UID /data`) or on the host.

**"no space left on device".** Old images, stopped containers and build cache pile up. See usage with `docker system df` and clean up with `docker system prune` (add `-a` to also remove unused images, and `--volumes` only if you are sure you don't need the data).
