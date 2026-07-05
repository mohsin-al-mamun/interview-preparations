import type { Question } from "./types";

export const dockerQuestions: Question[] = [

  // ── Core Concepts ─────────────────────────────────────────────────────────

  {
    id: "D001",
    file: "docker",
    tier: "surface",
    topic: "Core Concepts",
    question: "What is Docker and why do developers use it?",
    answer: "Docker is a platform that packages an application and all its dependencies into a standardized unit called a container. Containers run identically on any machine that has Docker installed — eliminating 'works on my machine' problems. Unlike VMs, containers share the host OS kernel (no full OS per container), making them fast to start and lightweight. Docker solves: dependency conflicts, environment parity (dev/staging/prod), and deployment consistency.",
    quickAnswer: "Packages app + deps into containers. Runs identically everywhere. Lighter than VMs (shared OS kernel). Solves 'works on my machine' and environment parity.",
    example: `# Without Docker: app needs Node 18, DB needs Postgres 15
# Different machines may have different versions, OS differences break things

# With Docker: everything declared, isolated, reproducible
docker run -p 3000:3000 my-api   # runs the same everywhere

# Quick demo: run a Node REPL without installing Node locally
docker run -it --rm node:18-alpine node
# → drops into Node REPL, then cleans up on exit`,
    output: `// Welcome to Node.js v18.x.x
// > 1 + 1
// 2`,
    explanation: "Docker uses Linux kernel features (namespaces for isolation, cgroups for resource limits) to create isolated processes. Each container gets its own filesystem, network, process tree, and user space — but shares the host kernel. This is why containers start in milliseconds (no OS boot) while VMs take minutes. On Mac/Windows, Docker Desktop runs a lightweight Linux VM that hosts all containers.",
    pitfall: "Containers are ephemeral — any data written inside a container is lost when the container stops. Use volumes for persistent data (databases, uploads). Also, 'same on any machine' requires same CPU architecture — an image built for ARM (Apple M-series) won't run on x86 without emulation or multi-platform builds.",
    interviewerExpectation: {
      junior: "Explain what Docker is, the image/container distinction, and why it's useful.",
      mid: "Compare containers vs VMs, explain namespaces/cgroups conceptually, and describe how Docker improves CI/CD pipelines.",
      senior: "Discuss container runtimes (containerd, runc), OCI spec, rootless containers, and how Kubernetes orchestrates containers.",
    },
    realWorldUse: "Every modern dev workflow. CI/CD pipelines, microservices, local development environments, and production deployments on AWS ECS, GCP Cloud Run, or Kubernetes.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["docker", "containers", "devops", "vm", "isolation"],
    followUp: [
      "What's the difference between a container and a VM?",
      "What Linux kernel features does Docker use for isolation?",
      "What happens to data when a container stops?",
    ],
    related: ["D002", "D003", "D023"],
  },

  {
    id: "D002",
    file: "docker",
    tier: "surface",
    topic: "Core Concepts",
    question: "What is the difference between a Docker image and a container?",
    answer: "An image is a read-only template — a snapshot of a filesystem with code, runtime, libraries, and configuration. A container is a running instance of an image. One image can spawn many containers. Images are built from a Dockerfile and stored in registries (Docker Hub, ECR, GCR). Containers are the live, running processes. Relationship: image is to class as container is to instance.",
    quickAnswer: "Image = read-only blueprint (built from Dockerfile, stored in registry). Container = running instance of an image. One image → many containers. Image:Container = Class:Instance.",
    example: `# Image — static, stored in registry
docker pull node:18-alpine       # download image
docker images                    # list local images

# Container — running instance
docker run node:18-alpine        # creates + starts container from image
docker run -d node:18-alpine     # detached (background)
docker ps                        # list running containers
docker ps -a                     # list all containers (inc. stopped)

# Same image, multiple containers
docker run -d -p 3001:3000 my-api   # instance 1
docker run -d -p 3002:3000 my-api   # instance 2 (same image, different port)

# Image layers — each Dockerfile instruction adds a layer
docker history node:18-alpine    # see all layers`,
    output: `// docker images:
// REPOSITORY   TAG         IMAGE ID       SIZE
// node         18-alpine   a1b2c3d4e5f6   174MB

// docker ps:
// CONTAINER ID   IMAGE        STATUS         PORTS
// f1e2d3c4b5a6   my-api:1.0   Up 2 minutes   0.0.0.0:3001->3000/tcp`,
    explanation: "Images are composed of layers — each Dockerfile instruction (FROM, RUN, COPY) adds a read-only layer. Layers are cached and shared between images that share a common base. When you create a container from an image, Docker adds a thin writable layer on top (copy-on-write). Files modified in a container only change the writable layer — the underlying image layers are untouched. This is why multiple containers from the same image don't duplicate the base image on disk.",
    pitfall: "Containers share the base image layers — they don't each get a full copy. Stopping a container doesn't delete it (`docker ps -a` shows stopped containers). Run `docker rm <id>` to remove, or use `docker run --rm` to auto-remove on exit. Deleting an image fails if any container (even stopped) still references it.",
    interviewerExpectation: {
      junior: "Clearly distinguish image vs container, know basic commands.",
      mid: "Explain layered filesystem, copy-on-write, and how layers affect build caching.",
      senior: "Discuss overlay2 filesystem driver, layer squashing, image manifest and digest, and content-addressable storage in Docker.",
    },
    realWorldUse: "Foundation for all Docker usage. Understanding the distinction matters for CI caching, registry storage optimization, and debugging container state issues.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["image", "container", "layers", "registry", "dockerfile"],
    followUp: [
      "How does Docker's layered filesystem work?",
      "How do you remove all stopped containers and unused images?",
      "What is an image digest vs an image tag?",
    ],
    related: ["D001", "D003", "D008"],
  },

  {
    id: "D003",
    file: "docker",
    tier: "surface",
    topic: "Dockerfile",
    question: "What are the most important Dockerfile instructions and what does each do?",
    answer: "`FROM` sets the base image. `RUN` executes a command during build (creates a new layer). `COPY` copies files from host into the image. `WORKDIR` sets the working directory. `ENV` sets environment variables. `EXPOSE` documents the port (doesn't publish it). `CMD` sets the default command when container starts (can be overridden). `ENTRYPOINT` sets the fixed executable (CMD provides default args to it). `ARG` declares build-time variables.",
    quickAnswer: "FROM=base image. RUN=build-time command. COPY=host→image. WORKDIR=set cwd. ENV=env var. EXPOSE=document port. CMD=default start command (overridable). ENTRYPOINT=fixed executable.",
    example: `FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files first (layer caching optimization)
COPY package*.json ./

# Install deps (cached if package.json unchanged)
RUN npm ci --only=production

# Copy application code
COPY . .

# Build TypeScript
RUN npm run build

# Document that app listens on 3000
EXPOSE 3000

# Non-root user for security
USER node

# Start command
CMD ["node", "dist/server.js"]`,
    output: `// docker build -t my-api .
// Step 1/9 : FROM node:18-alpine
// Step 2/9 : WORKDIR /app
// ...
// Successfully built a1b2c3d4e5f6
// Successfully tagged my-api:latest`,
    explanation: "`ENTRYPOINT` + `CMD` together: ENTRYPOINT is the executable, CMD provides default arguments. `docker run my-api --port=4000` overrides CMD but not ENTRYPOINT. Shell form (`CMD npm start`) runs via `/bin/sh -c` — signals don't reach the app. Exec form (`CMD [\"node\", \"server.js\"]`) runs directly — signals (SIGTERM for graceful shutdown) reach the process. Always use exec form for the main process.",
    pitfall: "`ADD` vs `COPY`: `COPY` is preferred — it only copies. `ADD` can also extract tarballs and fetch URLs, but this behavior is implicit and surprising. Use `COPY` unless you specifically need `ADD`'s extra features. Also, `EXPOSE` is documentation only — it doesn't actually open ports. You still need `-p` in `docker run` or `ports:` in docker-compose.",
    interviewerExpectation: {
      junior: "Know FROM, RUN, COPY, CMD, EXPOSE and what they do.",
      mid: "Explain ENTRYPOINT vs CMD, shell vs exec form, layer caching order, and WORKDIR.",
      senior: "Discuss ARG vs ENV, multi-stage builds using FROM multiple times, heredoc syntax, and .dockerignore impact on build context.",
    },
    realWorldUse: "Every Dockerized application. Getting Dockerfile right affects image size, build speed (layer caching), security (non-root user), and runtime behavior (signal handling).",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["dockerfile", "FROM", "RUN", "COPY", "CMD", "ENTRYPOINT", "layers"],
    followUp: [
      "What's the difference between ENTRYPOINT and CMD?",
      "Why does instruction order in a Dockerfile matter?",
      "What's the difference between shell form and exec form?",
    ],
    related: ["D002", "D008", "D011"],
  },

  {
    id: "D004",
    file: "docker",
    tier: "surface",
    topic: "CLI Commands",
    question: "What are the most important Docker CLI commands to know?",
    answer: "Core commands: `docker build` (create image from Dockerfile), `docker run` (create + start container), `docker ps` (list running containers), `docker stop/rm` (stop/remove container), `docker exec` (run command inside running container), `docker logs` (view container output), `docker pull/push` (registry operations), `docker images` (list images), `docker rmi` (remove image), `docker inspect` (detailed config), `docker cp` (copy files in/out).",
    quickAnswer: "build=create image. run=start container. ps=list running. exec=run inside. logs=view output. stop/rm=stop/delete. pull/push=registry. inspect=debug config.",
    example: `# Build
docker build -t my-api:1.0 .
docker build -t my-api:1.0 -f Dockerfile.prod .  # custom Dockerfile

# Run
docker run -d \                    # detached
  -p 3000:3000 \                   # host:container port
  -e NODE_ENV=production \         # env var
  -v /host/data:/app/data \        # volume mount
  --name my-api \                  # container name
  --rm \                           # auto-remove on exit
  my-api:1.0

# Debug
docker ps -a                       # all containers (inc. stopped)
docker logs my-api                 # stdout/stderr
docker logs -f my-api              # follow (tail -f)
docker exec -it my-api sh          # interactive shell
docker inspect my-api              # full JSON config

# Cleanup
docker stop my-api && docker rm my-api
docker system prune                # remove all stopped containers + dangling images
docker system prune -a             # also remove unused images`,
    output: `// docker ps:
// CONTAINER ID  NAME     STATUS       PORTS
// f1e2d3c4      my-api   Up 3 min     0.0.0.0:3000->3000/tcp

// docker logs my-api:
// Server listening on port 3000`,
    explanation: "`docker exec -it <name> sh` is the 'SSH into a container' equivalent — opens an interactive shell for debugging. Alpine-based images use `sh` not `bash`. `-i` keeps stdin open, `-t` allocates a pseudo-TTY. `docker inspect` gives the full JSON config — IP address, environment variables, volume mounts, network config. `docker system prune -a` is destructive — removes all images not used by a container, not just dangling ones.",
    pitfall: "`docker run` creates a NEW container every time — it doesn't restart an existing one. Use `docker start <name>` to restart a stopped container. Also, `docker stop` sends SIGTERM and waits 10s before SIGKILL. If your app doesn't handle SIGTERM, it gets killed forcefully after 10s — implement graceful shutdown.",
    interviewerExpectation: {
      junior: "Know build, run, ps, logs, exec, stop, rm.",
      mid: "Use docker run flags fluently (-d, -p, -e, -v, --name, --rm), debug with exec + logs + inspect.",
      senior: "Use docker buildx, docker manifest, docker save/load for air-gapped environments, and docker stats for resource monitoring.",
    },
    realWorldUse: "Daily developer workflow. Debug containers, test images locally, iterate on Dockerfiles, and manage running services without docker-compose.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["docker-cli", "build", "run", "exec", "logs", "debugging"],
    followUp: [
      "How do you get a shell inside a running container?",
      "What does `docker system prune` do?",
      "How do you copy a file from a container to the host?",
    ],
    related: ["D001", "D002", "D007"],
  },

  {
    id: "D005",
    file: "docker",
    tier: "surface",
    topic: "Networking",
    question: "How does port mapping work in Docker?",
    answer: "Port mapping binds a host port to a container port: `-p <host_port>:<container_port>`. Traffic to the host port is forwarded to the container's port. The container's port is where the application listens (internal). The host port is what external clients connect to. `EXPOSE` in the Dockerfile only documents the container port — you still need `-p` to actually publish it. Without `-p`, the container's ports are accessible only to other containers on the same Docker network.",
    quickAnswer: "`-p 8080:3000` = host port 8080 maps to container port 3000. External clients hit :8080. App inside listens on :3000. Without `-p`, port is only reachable inside Docker network.",
    example: `# Basic port mapping
docker run -p 8080:3000 my-api
# → curl localhost:8080 → reaches app listening on port 3000 inside container

# Bind to specific host interface (more secure)
docker run -p 127.0.0.1:8080:3000 my-api
# → only localhost can reach it, not external network

# Map multiple ports
docker run -p 8080:3000 -p 5432:5432 my-db

# Map a range of ports
docker run -p 8000-8005:8000-8005 my-api

# Random host port (Docker assigns one)
docker run -p 3000 my-api    # Docker picks a random host port
docker port my-api 3000      # find out which host port was assigned

# docker-compose equivalent
# ports:
#   - "8080:3000"
#   - "127.0.0.1:5432:5432"`,
    output: `// docker port my-api 3000
// 0.0.0.0:54321

// curl localhost:8080
// {"status":"ok"}`,
    explanation: "Docker's networking layer (implemented via iptables on Linux, or HyperKit NAT on Mac) intercepts traffic on the host port and routes it into the container. Binding to `0.0.0.0` (default) means all interfaces — any machine on the network can reach it. Binding to `127.0.0.1` restricts to localhost only, which is more secure for database ports you don't want externally exposed. In production (Kubernetes, ECS), port mapping is handled by the orchestrator — you rarely use `-p` directly.",
    pitfall: "A common mistake: the app inside the container must listen on `0.0.0.0` (all interfaces), not `127.0.0.1`. If the app only listens on localhost inside the container, port mapping won't work — traffic arrives at the container but nothing is listening on the container's external interface. In Node.js: `app.listen(3000)` defaults to `0.0.0.0`, which is correct.",
    interviewerExpectation: {
      junior: "Know the `-p host:container` syntax and what EXPOSE does (or doesn't do).",
      mid: "Explain interface binding (0.0.0.0 vs 127.0.0.1), why the app must listen on 0.0.0.0, and docker-compose port syntax.",
      senior: "Discuss iptables rules Docker creates, host network mode (`--network host`), and how Kubernetes Services replace port mapping.",
    },
    realWorldUse: "Every containerized service. Exposing APIs, databases, and monitoring endpoints. Understanding port binding prevents the 'I mapped the port but can't connect' mystery.",
    estimatedTime: "2 min",
    interviewFrequency: "Very High",
    tags: ["ports", "networking", "expose", "-p", "docker-run"],
    followUp: [
      "Why must the app inside a container listen on 0.0.0.0?",
      "What's the difference between EXPOSE and -p?",
      "How does `--network host` change port behavior?",
    ],
    related: ["D014", "D007"],
  },

  {
    id: "D006",
    file: "docker",
    tier: "surface",
    topic: "Volumes",
    question: "How do Docker volumes work and when do you use them?",
    answer: "Volumes persist data beyond container lifecycle. Three types: (1) Named volumes — managed by Docker, stored in Docker's area (`/var/lib/docker/volumes`), best for databases and persistent app data. (2) Bind mounts — map a specific host path into the container, best for development (live code reloading). (3) tmpfs mounts — in-memory only, for sensitive data that shouldn't touch disk. Use volumes for anything that must survive container restarts or removals.",
    quickAnswer: "Named volume: Docker-managed, persists data. Bind mount: host path → container, use for dev hot-reload. tmpfs: in-memory, for secrets. Containers are ephemeral — volumes are not.",
    example: `# Named volume (production — Docker manages location)
docker run -v pgdata:/var/lib/postgresql/data postgres:15
docker volume ls
docker volume inspect pgdata

# Bind mount (development — live code reload)
docker run -v $(pwd):/app -w /app node:18 npm run dev
# → changes to ./app on host instantly visible inside container

# tmpfs (sensitive in-memory data)
docker run --tmpfs /run/secrets:rw,noexec,nosuid my-api

# docker-compose volumes
# services:
#   db:
#     image: postgres:15
#     volumes:
#       - pgdata:/var/lib/postgresql/data   # named volume
#   api:
#     build: .
#     volumes:
#       - .:/app                            # bind mount (dev only)
#       - /app/node_modules                 # anonymous volume (preserve container's node_modules)
# volumes:
#   pgdata:`,
    output: `// docker volume ls:
// DRIVER   VOLUME NAME
// local    pgdata
// local    myapp_pgdata

// Data in pgdata survives: docker stop db && docker rm db && docker run -v pgdata:/var/lib/postgresql/data postgres:15`,
    explanation: "The anonymous volume trick (`- /app/node_modules`) is critical for bind-mount dev setups: if you mount your project root into `/app`, the host's `node_modules` (or lack thereof) overwrites the container's `node_modules`. Adding an anonymous volume for `node_modules` tells Docker to use the container's version — preserving the deps installed during image build.",
    pitfall: "Bind mounts on Mac/Windows are slow — the filesystem is proxied through the hypervisor. For large projects with many files (node_modules), this causes noticeable dev server lag. Solutions: don't bind-mount node_modules (anonymous volume), use Docker's new synchronized file shares (Docker Desktop 4.27+), or use `docker sync` tools. Named volumes are fast — no cross-OS filesystem layer.",
    interviewerExpectation: {
      junior: "Know three volume types and that containers are ephemeral by default.",
      mid: "Choose the right volume type per use case, explain the node_modules anonymous volume pattern, and configure docker-compose volumes.",
      senior: "Discuss volume drivers (NFS, EFS, cloud-backed), volume backup strategies, performance implications on Mac/Windows, and Kubernetes PersistentVolumes as the k8s equivalent.",
    },
    realWorldUse: "Every stateful containerized service: databases, file uploads, logs, SSL certificates. Dev bind mounts for live-reload workflows. Getting volumes wrong = data loss on container restart.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["volumes", "bind-mount", "persistence", "data", "tmpfs", "docker-compose"],
    followUp: [
      "What happens to a named volume when you `docker rm` the container?",
      "Why is the node_modules anonymous volume pattern needed?",
      "How do you back up a Docker volume?",
    ],
    related: ["D007", "D013"],
  },

  {
    id: "D007",
    file: "docker",
    tier: "surface",
    topic: "Docker Compose",
    question: "What is Docker Compose and how do you define a multi-service application?",
    answer: "Docker Compose defines and runs multi-container applications via a `docker-compose.yml` file. You declare services (containers), networks, and volumes declaratively. `docker compose up` starts everything. It manages: service startup order (`depends_on`), shared networks (services can reach each other by service name), volume mounts, environment variables, and port publishing — all in one file instead of multiple `docker run` commands.",
    quickAnswer: "Multi-container orchestration via YAML. Services, networks, volumes declared once. `docker compose up` starts all. Services find each other by service name as hostname.",
    example: `# docker-compose.yml
services:
  api:
    build: .                          # build from ./Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/mydb
      - NODE_ENV=development
    volumes:
      - .:/app                        # bind mount for dev
      - /app/node_modules             # preserve container node_modules
    depends_on:
      db:
        condition: service_healthy    # wait for health check to pass
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: mydb
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "user"]
      interval: 5s
      retries: 5

  redis:
    image: redis:7-alpine

volumes:
  pgdata:`,
    output: `// docker compose up
// [+] Running 3/3
// ✔ db    Started
// ✔ redis Started
// ✔ api   Started

// api can reach db at hostname "db" port 5432
// api can reach redis at hostname "redis" port 6379`,
    explanation: "Compose creates a default network for all services — each service is reachable by its service name as a hostname. `api` container can connect to `postgres://db:5432` because `db` resolves to the db container's IP. `depends_on` with `condition: service_healthy` waits for the health check to pass before starting the dependent service — much more reliable than just ordering start (which doesn't mean the service is ready). `restart: unless-stopped` auto-restarts crashed containers.",
    pitfall: "`depends_on` without a `condition` only waits for the container to start — not for the service inside to be ready. Postgres container starts in seconds but Postgres server takes a few more seconds to accept connections. Without `condition: service_healthy`, the API might try to connect before Postgres is ready. Always add health checks to database services.",
    interviewerExpectation: {
      junior: "Write a basic docker-compose.yml with two services, know up/down/logs/exec commands.",
      mid: "Configure health checks, depends_on conditions, named volumes, env vars from .env files, and profiles for dev vs prod.",
      senior: "Discuss Compose v2 vs v3, override files (docker-compose.override.yml), deploy config for Swarm, and when to graduate from Compose to Kubernetes.",
    },
    realWorldUse: "Local development environments for full-stack apps. Spin up API + DB + cache + message broker with one command. Also used in CI for integration testing with real services.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["docker-compose", "services", "networks", "volumes", "depends_on", "healthcheck"],
    followUp: [
      "How does service discovery work between Compose services?",
      "What's the difference between `depends_on` with and without `condition`?",
      "How do you use multiple Compose files for dev vs prod?",
    ],
    related: ["D005", "D006", "D012"],
  },

  {
    id: "D008",
    file: "docker",
    tier: "surface",
    topic: "Layer Caching",
    question: "How does Docker layer caching work and how do you optimize builds?",
    answer: "Each Dockerfile instruction creates a layer. Docker caches layers — if a layer's instruction and its inputs haven't changed, Docker reuses the cached layer and skips re-executing it. Cache is invalidated when: the instruction changes, source files copied change (for COPY/ADD), or any preceding layer is invalidated. Optimization: order instructions from least-to-most-frequently-changing. Copy package files first, install deps (cacheable), then copy source code (changes every build).",
    quickAnswer: "Instructions = layers. Layer cached if instruction + inputs unchanged. Cache busts for that layer AND all following layers. Ordering trick: COPY package.json → RUN npm install → COPY . . (deps cached unless package.json changes).",
    example: `# ❌ Bad: source code copy before npm install
# Every code change re-runs npm install (slow!)
FROM node:18-alpine
WORKDIR /app
COPY . .           # invalidates cache on ANY file change
RUN npm ci         # re-runs every time

# ✅ Good: separate package files from source code
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./     # only invalidates when package.json changes
RUN npm ci                # cached unless deps changed (fast!)
COPY . .                  # source code (changes often, but npm install already cached)
RUN npm run build

# Further optimization: use .dockerignore to exclude
# node_modules, .git, .env, dist, coverage
# from the build context (speeds up COPY . .)`,
    output: `# With caching:
# Step 4/7 : RUN npm ci
#  ---> Using cache          ← cached! skips npm install
#  ---> a1b2c3d4e5f6

# Without optimization (every build):
# Step 4/7 : RUN npm ci
#  ---> Running in f1e2d3c4b5a6   ← full reinstall every time
# (30-120 seconds wasted per build)`,
    explanation: "When a layer is invalidated, all subsequent layers are also invalidated — there's no way to restore a later cached layer after an earlier one busts. This is why ordering matters so much. The COPY package.json → npm install pattern exploits the fact that package files change infrequently, while source code changes every build. Cache keys for COPY are based on file content checksums — renaming a file invalidates the cache even if contents are the same.",
    pitfall: "`RUN apt-get update && apt-get install -y` should always be in one RUN instruction. If split: `apt-get update` caches, then later `apt-get install curl` busts cache and runs with the old (now stale) apt lists — potentially installing an old version. Combine update + install in one RUN to ensure the index is always fresh when packages are installed.",
    interviewerExpectation: {
      junior: "Know that layers cache and that package files should be copied before source.",
      mid: "Optimize a Dockerfile for caching, explain when cache is invalidated, and use .dockerignore.",
      senior: "Use BuildKit cache mounts (`--mount=type=cache,target=/root/.npm`) to persist npm cache across builds without creating image layers, and implement remote cache (registry-based) for CI.",
    },
    realWorldUse: "Slow builds kill developer productivity and CI pipelines. Proper layer ordering can cut build times from minutes to seconds. Critical for teams with frequent deployments.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["layers", "caching", "dockerfile", "build", "optimization", "dockerignore"],
    followUp: [
      "What is a BuildKit cache mount and how does it differ from layer caching?",
      "How does .dockerignore affect build performance?",
      "Why should apt-get update and apt-get install be in the same RUN?",
    ],
    related: ["D003", "D011", "D015"],
  },

  {
    id: "D009",
    file: "docker",
    tier: "surface",
    topic: "Environment Variables",
    question: "How do you manage environment variables in Docker?",
    answer: "Three ways: (1) `-e KEY=VALUE` in `docker run` (single var), (2) `--env-file .env` to load a file, (3) `environment:` or `env_file:` in docker-compose.yml. `ENV` in Dockerfile sets build-time defaults that persist into the container. `ARG` sets build-time-only variables (not in final image). For secrets, use Docker Secrets (Swarm), Kubernetes Secrets, or secret management services — never bake secrets into images.",
    quickAnswer: "`-e KEY=val` or `--env-file .env` for runtime. `ENV` in Dockerfile for defaults. `ARG` for build-time only. Never bake secrets into images — use Docker Secrets or external secret managers.",
    example: `# Dockerfile — build-time args and runtime defaults
ARG BUILD_VERSION=dev          # build-time only (not in final image)
FROM node:18-alpine
ENV NODE_ENV=production        # baked into image (runtime default)
ENV PORT=3000

# docker run — override at runtime
docker run -e NODE_ENV=staging -e PORT=4000 my-api
docker run --env-file .env.production my-api

# docker-compose.yml
services:
  api:
    build:
      context: .
      args:
        BUILD_VERSION: "1.2.3"   # passes ARG
    environment:
      NODE_ENV: production
      DATABASE_URL: \${DATABASE_URL}  # from host environment
    env_file:
      - .env.local               # load entire file

# .env file (never commit secrets!)
# DATABASE_URL=postgres://user:pass@localhost/db
# JWT_SECRET=my-secret

# Docker Secrets (Swarm / production)
echo "my-secret" | docker secret create jwt_secret -
# → secret available at /run/secrets/jwt_secret inside container`,
    output: `// Inside container: process.env.NODE_ENV = 'production'
// process.env.PORT = '3000' (unless overridden)
// ARG BUILD_VERSION is NOT available at runtime`,
    explanation: "`ARG` is erased from the final image — it only exists during the build phase. `ENV` is baked in and visible at runtime (`docker inspect` shows it). Never put passwords in `ENV` instructions — they're visible in image metadata. Runtime env vars (`-e`) are safer and override Dockerfile `ENV` defaults. `${VAR}` in docker-compose.yml interpolates from the host shell environment — useful for injecting CI/CD secrets without storing them in files.",
    pitfall: "Secrets in `ENV` instructions appear in `docker history` and `docker inspect` output — anyone with image access sees them. Even if you unset them in a later layer, they're still visible in the layer history. Use Docker Secrets, Vault, or runtime injection (`-e SECRET=$(vault read...)`) for sensitive values. Also, variables in `ARG` before `FROM` are not available after `FROM` — redeclare them if needed.",
    interviewerExpectation: {
      junior: "Know `-e`, `--env-file`, and ENV instruction.",
      mid: "Distinguish ARG vs ENV, explain why secrets shouldn't be in ENV, and configure docker-compose env_file.",
      senior: "Implement Docker Secrets for Swarm, integrate with Vault or AWS Secrets Manager for runtime injection, and use BuildKit secret mounts for build-time secrets (`--mount=type=secret`).",
    },
    realWorldUse: "Every Dockerized app needs environment-specific configuration (dev/staging/prod). Secure secret management is mandatory for production — a leaked DATABASE_URL or API key can be catastrophic.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["env", "environment", "secrets", "ARG", "ENV", "docker-compose", "security"],
    followUp: [
      "What's the difference between ARG and ENV?",
      "How do you pass secrets to a Docker build without baking them into the image?",
      "How do Docker Secrets work in Swarm?",
    ],
    related: ["D003", "D026"],
  },

  {
    id: "D010",
    file: "docker",
    tier: "surface",
    topic: "CLI Commands",
    question: "How do you debug a misbehaving Docker container?",
    answer: "Debugging toolkit: (1) `docker logs <name>` — view stdout/stderr, (2) `docker exec -it <name> sh` — interactive shell for live inspection, (3) `docker inspect <name>` — full config, network, mounts, (4) `docker stats` — live CPU/memory usage, (5) `docker events` — real-time event stream, (6) For crashed containers: `docker logs <name>` still works, and `docker run --entrypoint sh my-image` overrides the entrypoint to get a shell before the app runs.",
    quickAnswer: "logs = stdout/stderr. exec -it = shell inside. inspect = full config JSON. stats = live resources. Crashed? `docker run --entrypoint sh image` to inspect without app running.",
    example: `# View logs (stdout + stderr)
docker logs my-api
docker logs -f my-api           # follow
docker logs --tail 100 my-api   # last 100 lines
docker logs --since 5m my-api   # last 5 minutes

# Shell inside running container
docker exec -it my-api sh       # alpine uses sh (no bash)
docker exec -it my-api bash     # if bash is installed
docker exec my-api env          # print env vars

# Live resource usage
docker stats                    # all containers
docker stats my-api             # specific container

# Full config
docker inspect my-api | jq '.[0].NetworkSettings.IPAddress'
docker inspect my-api | jq '.[0].Mounts'

# Debug a container that crashes on start (override entrypoint)
docker run -it --rm --entrypoint sh my-api:1.0
# → inspect filesystem, check if files exist, test commands

# Check why container exited
docker inspect my-api | jq '.[0].State'`,
    output: `// docker stats:
// CONTAINER   CPU %   MEM USAGE / LIMIT   MEM %
// my-api      0.02%   89.5MiB / 2GiB      4.37%

// docker inspect | jq '.[0].State':
// { "Status": "exited", "ExitCode": 1, "Error": "" }`,
    explanation: "`docker logs` reads from the container's log driver — by default this is the local json-file driver which stores logs in `/var/lib/docker/containers/<id>/<id>-json.log`. In production, configure a log driver that ships to a centralized system (fluentd, CloudWatch, DataDog). `docker exec` requires the container to be running — for crashed containers use `--entrypoint sh` to start fresh without the failing command. `jq` is extremely useful for parsing `docker inspect` JSON output.",
    pitfall: "Containers without a shell (`scratch` base, distroless images) can't be exec'd into. For these, use `docker cp` to extract files, or build a debug variant of the image with debugging tools included. Also, `docker logs` shows stdout/stderr — if your app logs to a file instead of stdout, you won't see them. Always log to stdout in containers (12-factor app principle).",
    interviewerExpectation: {
      junior: "Use `docker logs` and `docker exec -it ... sh` for basic debugging.",
      mid: "Use `docker inspect` with `jq`, `docker stats` for resource issues, and `--entrypoint sh` for crashed containers.",
      senior: "Debug distroless containers (nsenter, ephemeral debug containers in k8s), analyze core dumps, use `docker top` and strace inside containers.",
    },
    realWorldUse: "Debugging is a daily Docker task. Containers abstract the runtime — knowing how to inspect them without direct OS access is essential.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["debugging", "logs", "exec", "inspect", "stats", "troubleshooting"],
    followUp: [
      "How do you debug a container that exits immediately on start?",
      "What's the difference between `docker logs` and tailing a log file?",
      "How do you get inside a distroless container?",
    ],
    related: ["D004", "D007"],
  },

  // ── Midground ─────────────────────────────────────────────────────────────

  {
    id: "D011",
    file: "docker",
    tier: "midground",
    topic: "Multi-stage Builds",
    question: "What are multi-stage Docker builds and why are they important?",
    answer: "Multi-stage builds use multiple `FROM` instructions in one Dockerfile. Each `FROM` starts a new stage. You `COPY --from=<stage>` artifacts from previous stages. This lets you use heavyweight build tools (compilers, dev deps) in early stages and copy only the final artifacts into a lean production image — drastically reducing image size and attack surface. The final image doesn't contain build tools, source code, or dev dependencies.",
    quickAnswer: "Multiple FROM instructions. Build stage = install all tools, compile. Final stage = copy only compiled output. Result: tiny prod image without build tooling. Critical for compiled languages and TypeScript.",
    example: `# Multi-stage: TypeScript Node.js API
# Stage 1: build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                      # install ALL deps (including devDeps)
COPY . .
RUN npm run build               # compile TypeScript → dist/

# Stage 2: production image
FROM node:18-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production    # production deps only
COPY --from=builder /app/dist ./dist   # compiled output only

USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]

# Result:
# builder stage: ~500MB (includes TypeScript, ts-node, all devDeps)
# production image: ~120MB (only runtime + compiled JS)`,
    output: `// docker build -t my-api .
// Final image: 118MB  ✅
// vs single-stage: 512MB  ❌

// docker history my-api --no-trunc
// (no TypeScript, tsc, ts-node, or source .ts files visible)`,
    explanation: "Stage names (`AS builder`) are optional but recommended for clarity. You can also reference stages by index (`COPY --from=0`). Non-final stages are discarded — they don't appear in the final image and don't contribute to its size. You can have as many stages as needed: install deps → build → test → production. BuildKit builds stages in parallel when possible. `docker build --target builder` builds up to a specific stage (useful for running tests).",
    pitfall: "Forgetting `npm ci --only=production` in the final stage — you copy `node_modules` from the builder stage which includes devDependencies, negating the size benefit. Also, `COPY --from` copies file metadata including timestamps — use `--chown=node:node` to set correct ownership in the final stage.",
    interviewerExpectation: {
      junior: "Know multi-stage builds reduce image size and what the pattern looks like.",
      mid: "Implement a multi-stage build for a TypeScript app, run tests in an intermediate stage, and target stages with `--target`.",
      senior: "Use BuildKit parallelism, combine with BuildKit cache mounts, implement `--target test` in CI vs `--target production` for deployment, and use `COPY --from` with external images.",
    },
    realWorldUse: "Standard practice for any compiled language or TypeScript Node.js project. A 500MB image vs 100MB image means faster deploys, smaller attack surface, and lower registry storage costs.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["multi-stage", "build", "optimization", "typescript", "size", "dockerfile"],
    followUp: [
      "How do you run tests in a multi-stage build and fail the build on test failure?",
      "How do you target a specific stage with `docker build`?",
      "Can you use an external image as a COPY --from source?",
    ],
    related: ["D003", "D008", "D019"],
  },

  {
    id: "D012",
    file: "docker",
    tier: "midground",
    topic: "Docker Compose",
    question: "How do you use Docker Compose for different environments (dev vs production)?",
    answer: "Use multiple Compose files with `docker compose -f` flag or override files. `docker-compose.yml` is the base config. `docker-compose.override.yml` is automatically merged for dev additions (bind mounts, dev ports). `docker-compose.prod.yml` has production-specific settings. Compose Profiles let you mark services that only start in certain scenarios. The `extends` key reuses service config across files.",
    quickAnswer: "Base `docker-compose.yml` + `docker-compose.override.yml` (auto-merged for dev). For prod: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up`. Profiles mark optional services.",
    example: `# docker-compose.yml (base — works in all envs)
services:
  api:
    build: .
    env_file: .env
  db:
    image: postgres:15-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:

# docker-compose.override.yml (auto-loaded in dev)
services:
  api:
    build:
      target: development       # build dev stage with hot-reload
    volumes:
      - .:/app                  # bind mount for live reload
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: development
  db:
    ports:
      - "5432:5432"             # expose DB to host in dev only

# docker-compose.prod.yml (explicit for production)
services:
  api:
    image: registry.example.com/my-api:\${TAG}   # pre-built image
    restart: always
    deploy:
      replicas: 2

# Dev (override auto-applied):
# docker compose up

# Production:
# docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Profiles (optional services)
# docker compose --profile monitoring up  (starts Grafana/Prometheus)`,
    output: `// Dev: bind mount active, DB port exposed, hot-reload running
// Prod: pre-built image, no bind mounts, restart: always`,
    explanation: "Compose merges files with last-write-wins for scalar values, and concatenates arrays. The override file only needs to specify what differs from the base — it doesn't duplicate everything. `docker-compose.override.yml` is a Git-ignored file for personal dev preferences (like extra port mappings or debug tools). The main `docker-compose.yml` is committed and shared. This separation keeps production config clean and prevents dev-only settings from leaking into prod.",
    pitfall: "Using the same Compose file for dev and prod without overrides leads to bind mounts in production (breaking immutability), dev ports exposed to production networks, or debug tools running in prod. Always separate concerns. Also, `restart: always` in dev is annoying — a crashing app restarts immediately, making it hard to see the error. Use `restart: no` for dev.",
    interviewerExpectation: {
      junior: "Know the override file pattern and `-f` flag for multiple files.",
      mid: "Implement dev/prod split, use profiles, and understand merge behavior.",
      senior: "Discuss Compose v2 deploy keys for Swarm, `watch` mode for live sync (Compose 2.22+), and when Compose becomes insufficient vs Kubernetes.",
    },
    realWorldUse: "Every team using Docker for local dev and CI. A clean dev/prod split is the difference between productive development and frustrating environment inconsistencies.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["docker-compose", "override", "profiles", "dev", "production", "environments"],
    followUp: [
      "How does Compose merge two files with `-f`?",
      "What are Compose profiles and when would you use them?",
      "What's `docker compose watch` and how does it differ from bind mounts?",
    ],
    related: ["D007", "D009"],
  },

  {
    id: "D013",
    file: "docker",
    tier: "midground",
    topic: "Volumes",
    question: "What is the difference between named volumes and bind mounts?",
    answer: "Named volumes are managed entirely by Docker — Docker decides where to store them on the host (`/var/lib/docker/volumes/`). They're portable, backed up with `docker volume`, and work identically on Mac/Linux/Windows. Bind mounts map a specific host filesystem path into the container — the host path must exist. They're faster to set up and ideal for dev (live code changes), but path-dependent (breaks on different machines) and have performance penalties on Mac/Windows.",
    quickAnswer: "Named volume: Docker-managed location, portable, fast on all OS. Bind mount: specific host path, path-dependent, dev-friendly for code changes but slow on Mac/Windows. Use named for DBs, bind for dev code.",
    example: `# Named volume — Docker manages location
docker run -v myapp_data:/app/data my-api
docker volume ls
# DRIVER   VOLUME NAME
# local    myapp_data

docker volume inspect myapp_data
# "Mountpoint": "/var/lib/docker/volumes/myapp_data/_data"

# Backup a named volume
docker run --rm \
  -v myapp_data:/source:ro \
  -v $(pwd):/backup \
  alpine tar czf /backup/data-backup.tar.gz -C /source .

# Bind mount — host path
docker run -v /host/specific/path:/app/data my-api
docker run -v $(pwd)/data:/app/data my-api  # relative (current dir)

# docker-compose comparison
services:
  api:
    volumes:
      - ./src:/app/src           # bind mount (dev)
      - uploads:/app/uploads     # named volume (data)
volumes:
  uploads:                       # declare named volume`,
    output: `// Named volume: survives docker rm, portable
// Bind mount: tied to host path, files visible on host immediately`,
    explanation: "Named volumes have better performance on Mac/Windows because Docker manages them inside the Linux VM (no cross-OS filesystem sync needed). Bind mounts on Mac go through gRPC FUSE or VirtioFS (newer Docker Desktop) — still slower than native. For databases: always use named volumes — bind mounting a database into a specific path risks data loss if the host path changes and makes the compose file machine-specific. For development source code: bind mounts are appropriate since you need host ↔ container file sync.",
    pitfall: "Bind mounting the entire project root over `/app` overwrites the container's `node_modules`. Use an anonymous volume to preserve the container's `node_modules`: `- /app/node_modules`. Named volumes can't easily be inspected — they're in Docker's storage area. Use `docker run --rm -v mydata:/data alpine ls /data` to inspect contents.",
    interviewerExpectation: {
      junior: "Know the syntax difference and which type to use for databases vs dev code.",
      mid: "Explain performance characteristics, the node_modules anonymous volume pattern, and backup strategy for named volumes.",
      senior: "Discuss volume drivers (nfs, efs, convoy), VirtioFS performance on macOS, and distributed storage for containerized databases in production.",
    },
    realWorldUse: "Choosing the wrong volume type is one of the most common Docker mistakes. Named volumes for persistence, bind mounts for development — this distinction matters daily.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["volumes", "bind-mount", "named-volume", "persistence", "performance"],
    followUp: [
      "How do you back up and restore a named volume?",
      "Why are bind mounts slower on Mac/Windows?",
      "What is VirtioFS in Docker Desktop?",
    ],
    related: ["D006", "D007"],
  },

  {
    id: "D014",
    file: "docker",
    tier: "midground",
    topic: "Networking",
    question: "How does Docker networking work? What are the network driver types?",
    answer: "Docker networks isolate container communication. Main drivers: (1) `bridge` (default) — containers on same bridge network communicate by container name; isolated from host. (2) `host` — container shares host's network stack directly, no NAT; highest performance but no isolation. (3) `none` — no network, completely isolated. (4) `overlay` — multi-host networking for Docker Swarm. Compose creates a default bridge network per project — all services in that file can reach each other by service name.",
    quickAnswer: "bridge (default): containers talk by name, isolated from host. host: shares host network, no isolation, fastest. none: no network. overlay: multi-host (Swarm). Compose default network connects all services.",
    example: `# Default bridge — containers reference each other by name
docker network create my-net
docker run -d --name api --network my-net my-api
docker run -d --name db --network my-net postgres:15
# api can reach db at hostname "db"

# Host network — no NAT, container uses host ports directly
docker run --network host nginx
# nginx listens on host's port 80 directly (no -p needed or useful)

# Inspect networks
docker network ls
docker network inspect my-net

# docker-compose — automatic network per project
# All services in docker-compose.yml join 'myproject_default' network
# api can reach db at hostname "db" automatically

# Custom network in Compose
networks:
  frontend:
  backend:
services:
  web:
    networks: [frontend, backend]
  api:
    networks: [backend]
  db:
    networks: [backend]       # db not reachable from frontend network`,
    output: `// docker network ls:
// DRIVER   NAME              SCOPE
// bridge   bridge            local
// host     host              local
// bridge   myproject_default local   ← created by Compose`,
    explanation: "The default bridge network (`bridge`) doesn't support DNS resolution by container name — you must use the container's IP. Custom bridge networks (created with `docker network create` or Compose) support DNS — containers find each other by name. This is why Compose's auto-created network allows `DATABASE_URL=postgres://db:5432` to work. Host networking is useful for performance-critical apps (database proxies, high-throughput gateways) where NAT overhead is significant, but sacrifices isolation.",
    pitfall: "Containers on the default `bridge` network can't resolve each other by name — only by IP. This surprises people who run two containers with `docker run` and wonder why `hostname -I db` fails. Always use a custom bridge network or Compose. Also, `--network host` on Mac/Windows doesn't behave like on Linux — it uses the VM's network stack, not the Mac host's.",
    interviewerExpectation: {
      junior: "Know bridge/host/none drivers and that Compose creates a default network.",
      mid: "Explain DNS resolution in custom networks vs default bridge, use custom networks to isolate frontend/backend, and inspect networks.",
      senior: "Discuss overlay networks for Swarm, macvlan for direct network interface access, CNI plugins in Kubernetes, and network policy for security segmentation.",
    },
    realWorldUse: "Network config determines security isolation and service discovery. Incorrect config exposes services to wrong networks or breaks inter-service communication.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["networking", "bridge", "host", "overlay", "dns", "compose"],
    followUp: [
      "Why do containers on the default bridge network not resolve by name?",
      "When would you use `--network host`?",
      "How do you isolate frontend and backend containers in Compose?",
    ],
    related: ["D005", "D007"],
  },

  {
    id: "D015",
    file: "docker",
    tier: "midground",
    topic: "Dockerfile",
    question: "What is .dockerignore and why is it important?",
    answer: "`.dockerignore` works like `.gitignore` — it excludes files and directories from the build context sent to the Docker daemon. Without it, `docker build` sends the entire project directory (including `node_modules`, `.git`, `.env`, `dist`) to the daemon before processing the Dockerfile. This wastes time and network bandwidth, accidentally includes sensitive files, and busts layer caches unnecessarily. Always create `.dockerignore` alongside your Dockerfile.",
    quickAnswer: "Excludes files from build context sent to Docker daemon. Without it: slow builds (sending node_modules), secrets leaked into image, unnecessary cache busts. Same syntax as .gitignore.",
    example: `# .dockerignore
node_modules
.git
.gitignore
.env
.env.*
dist
build
coverage
*.log
.DS_Store
.nyc_output
.next
README.md
docker-compose*.yml
Dockerfile*

# Why each matters:
# node_modules → massive, slow to send, will be installed fresh in container
# .git          → unnecessary, slows context transfer
# .env          → secrets — NEVER send to build context
# dist/build    → stale output, multi-stage builds will produce fresh output
# coverage      → not needed in image
# *.log         → irrelevant, adds size

# Verify what's in build context (before building)
docker build --no-cache --progress=plain . 2>&1 | head -20`,
    output: `// Without .dockerignore:
// Sending build context to Docker daemon  892.4MB   ← node_modules!
//
// With .dockerignore:
// Sending build context to Docker daemon  48.2kB   ← just source files`,
    explanation: "The build context is the entire directory tree sent to the Docker daemon before any instruction runs. Even if your Dockerfile never copies `node_modules`, Docker still sends them over if not excluded — this wastes time, especially with remote Docker daemons (Docker-in-Docker CI, remote build servers). `.env` files being in the build context is particularly dangerous: even if you never `COPY .env`, it might be accidentally included by `COPY . .` if `.dockerignore` is missing.",
    pitfall: "A common mistake: having `.env` in `.gitignore` but forgetting `.dockerignore`. `COPY . .` in the Dockerfile picks up `.env` from the build context if not excluded — and the secret gets baked into the image layer, visible in `docker history`. Always maintain `.dockerignore` alongside `.gitignore`.",
    interviewerExpectation: {
      junior: "Know .dockerignore exists and that node_modules should be excluded.",
      mid: "Explain build context concept, why secrets in context are dangerous even without COPY, and how it affects cache.",
      senior: "Discuss build context performance at scale (remote builders, BuildKit), and use `docker buildx build --secret` to safely pass secrets without build context.",
    },
    realWorldUse: "Every project using Docker. A missing .dockerignore is a common cause of: slow CI builds, accidental secret exposure, and unexpected cache behavior.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["dockerignore", "build-context", "security", "performance", "secrets"],
    followUp: [
      "What's the difference between not copying a file in the Dockerfile vs excluding it with .dockerignore?",
      "How does .dockerignore affect layer caching?",
      "How do you pass a secret to a Docker build without it appearing in the image?",
    ],
    related: ["D003", "D008", "D009"],
  },

  {
    id: "D016",
    file: "docker",
    tier: "midground",
    topic: "Registry",
    question: "How do Docker registries work and how do you push and pull images?",
    answer: "A registry stores Docker images. Docker Hub is the default public registry. Private options: AWS ECR, GCP Artifact Registry, GitHub Container Registry (GHCR), self-hosted Harbor. Images are identified by `registry/repository:tag` (e.g., `docker.io/library/node:18-alpine`). `docker push` uploads to registry, `docker pull` downloads. Tags are mutable pointers — `latest` can change. Image digests (SHA256) are immutable and should be used in production.",
    quickAnswer: "Registry stores images. Hub is default. Push: `docker push registry/repo:tag`. Pull: `docker pull`. Tags mutable, digests immutable. Use digest (`@sha256:...`) in prod for reproducibility.",
    example: `# Tag and push to Docker Hub
docker build -t my-api .
docker tag my-api myusername/my-api:1.0.0
docker tag my-api myusername/my-api:latest
docker push myusername/my-api:1.0.0
docker push myusername/my-api:latest

# AWS ECR
aws ecr get-login-password --region us-east-1 \
  | docker login --username AWS --password-stdin \
  123456789.dkr.ecr.us-east-1.amazonaws.com

docker tag my-api 123456789.dkr.ecr.us-east-1.amazonaws.com/my-api:1.0.0
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/my-api:1.0.0

# GitHub Container Registry
docker tag my-api ghcr.io/myorg/my-api:1.0.0
docker push ghcr.io/myorg/my-api:1.0.0

# Pull by digest (immutable — guaranteed to get exact image)
docker pull myusername/my-api@sha256:a1b2c3d4e5f6...

# Get the digest of a local image
docker inspect my-api | jq '.[0].RepoDigests'`,
    output: `// docker push output:
// 1.0.0: digest: sha256:a1b2c3d4e5f6... size: 1234
//
// docker pull myusername/my-api:latest
// (may get a different image tomorrow if tag was updated)`,
    explanation: "Image tags are like Git branch names — they're mutable pointers. `latest` is just a tag, not guaranteed to be the latest version. In CI/CD, tag images with the Git commit SHA (`my-api:${GIT_SHA}`) for traceability. In Kubernetes manifests, pin to a specific digest (`image: my-api@sha256:...`) to prevent unexpected updates when a tag is re-pushed. ECR requires authentication via the AWS CLI — the token expires every 12 hours.",
    pitfall: "Never deploy with `:latest` in production. If someone pushes a broken image with the `latest` tag, your next deployment or pod restart pulls the broken version. Always use versioned tags or digests. Also, Docker Hub rate-limits unauthenticated pulls (100 pulls/6h per IP) — CI systems often hit this. Authenticate with Docker Hub in CI or use ECR/GHCR.",
    interviewerExpectation: {
      junior: "Know Docker Hub, how to tag and push/pull images.",
      mid: "Explain mutable tags vs immutable digests, authenticate to private registries in CI, and understand registry storage (layers are deduplicated).",
      senior: "Implement image promotion pipelines (dev → staging → prod tags), configure ECR lifecycle policies for cost, use Cosign for image signing/verification, and set up a Harbor registry.",
    },
    realWorldUse: "CI/CD pipelines build and push to a registry, deployment systems pull from it. Registry strategy (tagging conventions, auth, access control) directly affects deployment reliability and security.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["registry", "docker-hub", "ecr", "push", "pull", "tags", "digest"],
    followUp: [
      "What's the difference between a tag and a digest?",
      "How do you authenticate to ECR in a CI/CD pipeline?",
      "How does Docker Hub rate limiting affect CI?",
    ],
    related: ["D002", "D028"],
  },

  {
    id: "D017",
    file: "docker",
    tier: "midground",
    topic: "Health Checks",
    question: "How do Docker health checks work and how do you configure them?",
    answer: "A health check is a command Docker runs periodically inside the container to test if the service is working. If it fails repeatedly, Docker marks the container as `unhealthy`. Compose `depends_on` with `condition: service_healthy` waits for this. Orchestrators (Swarm, Kubernetes) can restart unhealthy containers and route traffic only to healthy ones. Define in Dockerfile with `HEALTHCHECK` or in docker-compose.yml under `healthcheck:`.",
    quickAnswer: "Periodic command to test service readiness. Pass = healthy, fail × threshold = unhealthy. Compose depends_on waits for healthy. Orchestrators restart unhealthy containers. Use `curl /health` or `pg_isready`.",
    example: `# In Dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# For Postgres
HEALTHCHECK --interval=5s --timeout=5s --retries=5 \
  CMD pg_isready -U postgres || exit 1

# docker-compose.yml
services:
  api:
    build: .
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 20s   # grace period before first check

  db:
    image: postgres:15
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  api2:
    depends_on:
      db:
        condition: service_healthy   # api2 starts only after db passes health check`,
    output: `// docker inspect my-api | jq '.[0].State.Health'
// { "Status": "healthy", "FailingStreak": 0,
//   "Log": [{ "ExitCode": 0, "Output": "" }] }

// docker ps:
// STATUS: Up 2 minutes (healthy)`,
    explanation: "`start_period` gives the container time to initialize before health checks start counting failures — critical for apps that take time to start (JVM warmup, database migrations). Without it, a slow-starting app fails 3 health checks before it's ready and gets marked unhealthy. `--interval` is how often to check. `--timeout` is how long the check command can run before it's considered failed. `--retries` is consecutive failures before marking unhealthy. Use `CMD` (exec form) to avoid shell overhead for simple checks.",
    pitfall: "curl is not available in Alpine images by default — you need to `RUN apk add --no-cache curl` or use wget instead: `wget -qO- http://localhost:3000/health`. Better: use Node.js itself for the check: `CMD node -e \"require('http').get('http://localhost:3000/health', r => process.exit(r.statusCode === 200 ? 0 : 1))\"` — no extra tool needed.",
    interviewerExpectation: {
      junior: "Know HEALTHCHECK exists and what it does.",
      mid: "Configure health checks for API and database services, use `start_period`, and implement a `/health` endpoint.",
      senior: "Discuss liveness vs readiness vs startup probes (Kubernetes), deep vs shallow health checks, and using health checks to implement zero-downtime deployments.",
    },
    realWorldUse: "Production reliability. Without health checks, orchestrators can't distinguish a healthy container from a crashed one. Health checks enable auto-recovery, proper startup ordering, and load balancer integration.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["healthcheck", "health", "compose", "depends_on", "reliability", "kubernetes"],
    followUp: [
      "What's the difference between Docker health checks and Kubernetes liveness/readiness probes?",
      "How do you implement a meaningful health check endpoint in your API?",
      "What's the `start_period` option for?",
    ],
    related: ["D007", "D012"],
  },

  {
    id: "D018",
    file: "docker",
    tier: "midground",
    topic: "Security",
    question: "How do you run a Docker container as a non-root user?",
    answer: "By default, processes inside containers run as root (UID 0). If an attacker escapes the container, they have root on the host. Running as a non-root user limits blast radius. Solution: create a user in the Dockerfile and use `USER` instruction before `CMD`. For Node.js, the official images ship with a `node` user (UID 1000). File permissions must be set correctly for the non-root user to read the app files.",
    quickAnswer: "Default container process = root = dangerous. Use `USER node` (Node images have pre-created node user). Set file ownership with `--chown=node:node` in COPY. Or create your own user with `adduser`.",
    example: `# For Node.js (node user pre-exists in official images)
FROM node:18-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

# Copy with correct ownership
COPY --chown=node:node . .

# Switch to non-root user before CMD
USER node

EXPOSE 3000
CMD ["node", "server.js"]

# For other images — create user manually
FROM ubuntu:22.04
RUN groupadd -r appgroup && useradd -r -g appgroup appuser

WORKDIR /app
COPY --chown=appuser:appgroup . .

USER appuser
CMD ["./app"]

# Verify in container
docker run my-api whoami
# → node (not root)

docker run my-api id
# → uid=1000(node) gid=1000(node) groups=1000(node)`,
    output: `// docker run my-api whoami
// node

// Without USER instruction:
// docker run node:18-alpine whoami
// root   ← dangerous default`,
    explanation: "Even in a container, root is root. Container breakout vulnerabilities (like the `runc` escape CVEs) allow root inside a container to become root on the host. Non-root users significantly reduce impact. `WORKDIR` creates the directory as root — if you switch `USER` after, the user may not be able to write to it. Use `RUN chown -R node:node /app` or `COPY --chown=node:node` to fix ownership before `USER` instruction. Ports below 1024 require root — use port 3000+ inside containers and map to 80/443 via `-p 80:3000`.",
    pitfall: "Forgetting to set file ownership before `USER` causes permission errors at runtime. The app can't read its own files. Test with `docker run my-image ls -la /app` to verify permissions before deploying. Also, if a startup script needs to run privileged operations (bind to port 80), use capabilities (`--cap-add NET_BIND_SERVICE`) or a reverse proxy instead of running as root.",
    interviewerExpectation: {
      junior: "Know `USER` instruction exists and that running as root is a risk.",
      mid: "Implement non-root user correctly with proper file permissions and understand port restrictions.",
      senior: "Discuss Linux capabilities (`--cap-drop ALL`, `--cap-add`), seccomp profiles, AppArmor/SELinux with Docker, and rootless Docker itself (Docker daemon without root).",
    },
    realWorldUse: "Security requirement for production containers. Most container security benchmarks (CIS Docker Benchmark) and cloud provider compliance requirements mandate non-root container users.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["security", "non-root", "USER", "permissions", "container-security"],
    followUp: [
      "What is rootless Docker?",
      "How do you drop Linux capabilities from a container?",
      "What's the CIS Docker Benchmark?",
    ],
    related: ["D003", "D026"],
  },

  {
    id: "D019",
    file: "docker",
    tier: "midground",
    topic: "Optimization",
    question: "How do you minimize Docker image size?",
    answer: "Key techniques: (1) Use alpine or slim base images, (2) Multi-stage builds (copy only artifacts), (3) Combine RUN commands to minimize layers, (4) Remove apt/apk cache in same RUN as install, (5) Use `npm ci --only=production`, (6) `.dockerignore` to exclude unnecessary files, (7) Use `--no-install-recommends` with apt, (8) Use distroless images for minimal attack surface. Smaller images = faster pulls, less storage, smaller attack surface.",
    quickAnswer: "Alpine base + multi-stage + combine RUN + clean cache in same layer + prod-only deps + .dockerignore + distroless. Measure with `docker images` and `docker history`.",
    example: `# ❌ Large (700MB+)
FROM node:18
WORKDIR /app
COPY . .
RUN npm install    # includes devDeps, node_modules is huge

# ✅ Small (~120MB)
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production   # no devDeps
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]

# Clean up in same RUN (critical for Alpine)
RUN apk add --no-cache \
      postgresql-client \
      curl \
    && rm -rf /var/cache/apk/*   # clean in SAME RUN instruction

# Or use --no-cache (apk)
RUN apk add --no-cache curl

# apt equivalent
RUN apt-get update && apt-get install -y --no-install-recommends \
      curl \
    && rm -rf /var/lib/apt/lists/*`,
    output: `// docker images:
// REPOSITORY   TAG     SIZE
// my-api       naive   892MB   ❌
// my-api       opt     118MB   ✅

// docker history my-api:opt --no-trunc
// shows each layer's size contribution`,
    explanation: "Layer size is permanent once created. If you `apt-get install curl && rm -rf /var/lib/apt/lists/*` in TWO separate RUN commands, the cache files are still in the first layer — the rm only affects the writable layer on top. In ONE RUN, everything executes before the layer is committed, so the cleanup actually reduces layer size. `--no-install-recommends` for apt prevents pulling in dozens of suggested packages that aren't needed.",
    pitfall: "Using `RUN npm install` instead of `npm ci` in production — npm install creates lockfile if absent and may resolve different versions. `npm ci` is reproducible and faster (skips lockfile logic). Also, `node:18` is a 1GB+ image — always start with `node:18-alpine` (~175MB) unless you specifically need glibc-only native modules (some packages require glibc instead of musl).",
    interviewerExpectation: {
      junior: "Know alpine base images and multi-stage builds reduce size.",
      mid: "Apply all techniques, measure with `docker history`, and explain why cleanup must be in same RUN.",
      senior: "Use distroless images, Chainguard images, implement image scanning (Trivy, Snyk), and analyze layer contents with `dive` tool.",
    },
    realWorldUse: "Image size directly impacts: pull time (slower deploys on cold nodes), storage costs (ECR/GCR charges per GB), and security (more packages = larger attack surface).",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["optimization", "alpine", "multi-stage", "size", "layers", "distroless"],
    followUp: [
      "What is a distroless image and when would you use one?",
      "Why must package cache cleanup be in the same RUN instruction?",
      "What tool would you use to analyze image layer composition?",
    ],
    related: ["D003", "D008", "D011"],
  },

  {
    id: "D020",
    file: "docker",
    tier: "midground",
    topic: "Node.js in Docker",
    question: "What are the best practices for running Node.js in Docker?",
    answer: "Key practices: (1) Use `node:LTS-alpine` base, (2) Run as `node` user (non-root), (3) Use `npm ci` not `npm install` for reproducible builds, (4) Use exec form CMD (`[\"node\", \"server.js\"]`) for proper signal handling, (5) Implement graceful shutdown (SIGTERM handler), (6) Log to stdout/stderr not files, (7) Handle `NODE_ENV=production` in env not Dockerfile, (8) Pin the exact Node version (not `node:latest`), (9) Anonymous volume for `node_modules` in dev.",
    quickAnswer: "node:LTS-alpine + non-root user + npm ci + exec-form CMD + SIGTERM handler + stdout logging + pin Node version + .dockerignore node_modules.",
    example: `FROM node:18.19.0-alpine AS production
# Pin exact version ↑ not :latest or :18

WORKDIR /app

# Install production deps
COPY package*.json ./
RUN npm ci --omit=dev \
    && npm cache clean --force

# Copy compiled output (from multi-stage builder)
COPY --chown=node:node dist/ ./dist/

# Non-root
USER node

# Exec form — signals reach Node directly (not via sh -c)
CMD ["node", "dist/server.js"]

# In server.js — graceful shutdown for SIGTERM (k8s sends this)
# process.on('SIGTERM', async () => {
#   await server.close();
#   process.exit(0);
# });

# Dev Dockerfile (hot-reload)
FROM node:18-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm install                    # all deps incl. nodemon/ts-node
CMD ["npm", "run", "dev"]         # nodemon watches /app (bind mount)`,
    output: `// exec form CMD: SIGTERM → Node process directly
// shell form CMD: SIGTERM → /bin/sh (doesn't forward to Node)
// Result: graceful shutdown works with exec form, broken with shell form`,
    explanation: "The shell form (`CMD npm start`) runs as `/bin/sh -c 'npm start'`, making `sh` PID 1. SIGTERM goes to `sh`, which may not forward it to Node — leaving the app to be SIGKILL'd after the grace period. The exec form (`CMD [\"node\", \"server.js\"]`) makes Node PID 1 directly — SIGTERM reaches it. In Kubernetes, this difference determines whether graceful shutdown happens. Logging to stdout ensures Docker's log driver captures it — essential for log aggregation (CloudWatch, Datadog).",
    pitfall: "Using `node:latest` or `node:18` (major-version-only) causes image rebuilds to potentially pull a different patch version — breaking reproducibility. Pin to minor or patch: `node:18.19.0-alpine`. Also, `npm install` in production creates a lockfile if absent and resolves potentially different versions than development — always use `npm ci`.",
    interviewerExpectation: {
      junior: "Know non-root user, npm ci, and alpine base.",
      mid: "Implement exec-form CMD, SIGTERM handling, stdout logging, and multi-stage build for TypeScript.",
      senior: "Tune Node heap size with `--max-old-space-size` for container memory limits, use `--max-semi-space-size`, set resource limits in Compose/Kubernetes matching Node's heap config.",
    },
    realWorldUse: "Every containerized Node.js API. These practices determine whether the app handles rolling deploys gracefully, logs correctly, and runs securely.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["node", "best-practices", "signal", "graceful-shutdown", "alpine", "npm-ci"],
    followUp: [
      "What happens to SIGTERM when using shell-form CMD?",
      "How do you configure Node's heap size to match container memory limits?",
      "Why pin to exact Node versions instead of major-version tags?",
    ],
    related: ["D003", "D011", "D018"],
  },

  {
    id: "D021",
    file: "docker",
    tier: "midground",
    topic: "Docker Compose",
    question: "How do you run database migrations in a Dockerized application?",
    answer: "Options: (1) Migration init container — a separate service that runs migrations and exits, with `depends_on: condition: service_completed_successfully` (Compose v2.1+). (2) Entrypoint script — shell script that runs migrations then starts the app. (3) Application startup — run migrations as part of app boot code. The init container pattern is cleanest: failures are visible, it can be retried, and it decouples migration logic from the app.",
    quickAnswer: "Init container pattern (cleanest): separate service runs migrations, exits 0 on success. App `depends_on` it with `condition: service_completed_successfully`. Or entrypoint script: migrate then exec app.",
    example: `# docker-compose.yml — init container pattern
services:
  migrate:
    build: .
    command: npx prisma migrate deploy   # or knex migrate:latest
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/mydb
    depends_on:
      db:
        condition: service_healthy
    restart: "no"   # don't restart if it fails — we want to know

  api:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      migrate:
        condition: service_completed_successfully  # Compose 2.1+
      db:
        condition: service_healthy

  db:
    image: postgres:15-alpine
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "user"]
      interval: 5s
      retries: 5

# Entrypoint script alternative
# entrypoint.sh
#!/bin/sh
npx prisma migrate deploy   # run migrations
exec node dist/server.js    # exec replaces shell (PID 1 = Node)`,
    output: `// docker compose up
// db:       healthy
// migrate:  Applying migration 20240101_init... done (exited 0)
// api:      Server on :3000`,
    explanation: "`service_completed_successfully` (not `service_healthy`) waits for a service to exit with code 0 — perfect for one-shot jobs like migrations. `service_healthy` waits for a passing health check — for long-running services like databases. The `exec` in the entrypoint script is critical: `exec node server.js` replaces the shell process with Node (PID 1), enabling proper signal handling. Without `exec`, the shell becomes PID 1 and doesn't forward SIGTERM to Node.",
    pitfall: "Running migrations inside the app's `main()` or startup function causes issues: multiple app instances (replicas) race to run migrations simultaneously, leading to conflicts. The init container runs once before the app starts — no race. Also, migrations that take longer than `depends_on` timeout will fail the startup sequence — ensure `start_period` on health checks covers migration time.",
    interviewerExpectation: {
      junior: "Know migrations need to run before the app starts.",
      mid: "Implement the init container pattern with `service_completed_successfully` and proper health checks.",
      senior: "Discuss zero-downtime migrations (backward-compatible schema changes), multi-replica migration safety, and Kubernetes Jobs for migration workloads.",
    },
    realWorldUse: "Every Dockerized app with a database. Wrong migration ordering causes startup failures, data corruption, or race conditions in multi-replica deployments.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["migrations", "docker-compose", "init-container", "depends_on", "database", "prisma"],
    followUp: [
      "How do you handle migrations in a Kubernetes deployment?",
      "What's the difference between `service_completed_successfully` and `service_healthy`?",
      "How do you run migrations safely with multiple app replicas?",
    ],
    related: ["D007", "D012", "D017"],
  },

  {
    id: "D022",
    file: "docker",
    tier: "midground",
    topic: "Logging",
    question: "How does container logging work in Docker?",
    answer: "Docker captures stdout and stderr from the container process. The log driver controls where logs go. Default: `json-file` driver stores logs in `/var/lib/docker/containers/<id>/`. Other drivers: `syslog`, `journald`, `fluentd`, `awslogs` (CloudWatch), `gcplogs`. View with `docker logs`. Configure log rotation to prevent disk exhaustion. In production, use a centralized logging driver or a sidecar that ships logs to Datadog, ELK, CloudWatch.",
    quickAnswer: "Docker captures stdout/stderr. Default: json-file driver. View: `docker logs`. Production: awslogs/fluentd/Datadog driver. Always configure log rotation. App must log to stdout, not files.",
    example: `# Default json-file — gets large without rotation
# /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}

# Per-container log driver (overrides daemon default)
docker run --log-driver awslogs \
  --log-opt awslogs-region=us-east-1 \
  --log-opt awslogs-group=/my-app/api \
  my-api

# docker-compose.yml
services:
  api:
    logging:
      driver: awslogs
      options:
        awslogs-region: us-east-1
        awslogs-group: /my-app/api
        awslogs-stream: api-{hostname}

# View logs
docker logs my-api
docker logs -f my-api              # follow (like tail -f)
docker logs --tail 50 my-api       # last 50 lines
docker logs --since 2024-01-01 my-api

# Structured logging (best practice) — log JSON to stdout
console.log(JSON.stringify({ level: 'info', msg: 'Request', method: 'GET' }));`,
    output: `// docker logs my-api:
// {"level":"info","msg":"Server started","port":3000}
// {"level":"info","msg":"Request","method":"GET","path":"/health"}`,
    explanation: "The 12-factor app principle: treat logs as event streams — write to stdout, let the platform collect them. Docker captures stdout/stderr and the log driver ships them. Logging to a file inside the container means logs are lost when the container is removed, and log management (rotation, shipping) requires separate tooling inside the container. Without log rotation, `json-file` fills the disk — critical to configure in production.",
    pitfall: "`docker logs` doesn't work with the `none` driver or with remote drivers (`awslogs`, `fluentd`) — the output is sent to the external system directly. If you set `awslogs` as the log driver, `docker logs` returns empty. Monitor the external system (CloudWatch, Datadog) instead. Also, logging sensitive data (passwords, tokens) to stdout is dangerous — redact before logging.",
    interviewerExpectation: {
      junior: "Know `docker logs` command and that apps should log to stdout.",
      mid: "Configure log rotation, explain log drivers, and set up Compose logging.",
      senior: "Implement structured JSON logging with pino/winston, configure remote log aggregation (ELK, CloudWatch), and handle log correlation IDs across microservices.",
    },
    realWorldUse: "Log management is an operational requirement. Without proper logging setup, debugging production issues becomes very difficult. Disk exhaustion from unrotated logs is a common production incident.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["logging", "log-driver", "stdout", "json-file", "awslogs", "cloudwatch"],
    followUp: [
      "What is the 12-factor app logging principle?",
      "How do you rotate Docker logs to prevent disk exhaustion?",
      "What happens to `docker logs` output when using the `awslogs` driver?",
    ],
    related: ["D004", "D007"],
  },

  // ── Bedrock ───────────────────────────────────────────────────────────────

  {
    id: "D023",
    file: "docker",
    tier: "bedrock",
    topic: "Internals",
    question: "What Linux kernel features does Docker use for container isolation?",
    answer: "Docker uses: (1) **Namespaces** — isolate process view of the system (PID, network, mount, UTS, IPC, user namespaces). Each container gets its own PID namespace (PID 1 in container ≠ PID 1 on host), network namespace (own network stack), mount namespace (own filesystem view). (2) **cgroups** (control groups) — limit and account for resources (CPU, memory, disk I/O). (3) **UnionFS** (overlay2) — layered filesystem for images. (4) **seccomp** — filter system calls.",
    quickAnswer: "Namespaces = isolation (PID, network, mount, UTS, IPC, user). cgroups = resource limits (CPU, memory). overlay2 = layered filesystem. seccomp = syscall filtering. Together = container.",
    example: `# See namespaces in action
docker run -d --name c1 alpine sleep 3600

# Host sees different PID than container
docker exec c1 ps    # shows PID 1 inside container
ps aux | grep sleep  # different PID on host

# Container has its own network namespace
docker exec c1 ip addr   # only sees its own veth interface
ip addr                  # host sees all interfaces

# Resource limits (cgroups)
docker run --memory=256m --cpus=0.5 my-api
# → container limited to 256MB RAM and 0.5 CPU cores

# Verify cgroup limits
docker inspect my-api | jq '.[0].HostConfig | {Memory, NanoCpus}'

# See overlay2 layers
docker inspect my-api | jq '.[0].GraphDriver'
# → layers stacked: /var/lib/docker/overlay2/<layer-id>`,
    output: `// docker exec c1 ps:
// PID   USER  COMMAND
// 1     root  sleep 3600    ← PID 1 inside container

// ps aux on host:
// 98765 root  sleep 3600    ← different PID on host`,
    explanation: "PID namespace: the container thinks its process is PID 1. On the host, it's a regular process with a different PID. Network namespace: the container gets a virtual ethernet pair (`veth`) — one end in the container, one end on the `docker0` bridge on the host. Mount namespace: the container sees its own overlay2 filesystem, not the host's. User namespace: can map root inside container to a non-privileged UID on the host (rootless Docker). cgroups v2 (modern Linux) unifies resource control and is required for some container features.",
    pitfall: "Containers are isolated, not secure by default. A privileged container (`--privileged`) gets access to all host devices and capabilities — essentially removes isolation. Avoid `--privileged` in production; use specific `--cap-add` for needed capabilities. Also, sharing the host's PID namespace (`--pid host`) lets the container see and send signals to all host processes — obviously dangerous.",
    interviewerExpectation: {
      junior: "Know namespaces and cgroups exist and roughly what they do.",
      mid: "Explain each namespace type, how cgroups limit resources, and what `--privileged` does.",
      senior: "Discuss user namespaces for rootless Docker, cgroups v1 vs v2 differences, seccomp profiles, AppArmor/SELinux with Docker, and container escape vulnerabilities.",
    },
    realWorldUse: "Understanding internals helps debug isolation issues, configure security correctly, tune resource limits, and understand why some operations (like mounting filesystems) require elevated privileges.",
    estimatedTime: "4 min",
    interviewFrequency: "Low",
    tags: ["internals", "namespaces", "cgroups", "overlay2", "isolation", "linux"],
    followUp: [
      "What is a privileged container and why is it dangerous?",
      "How do user namespaces enable rootless Docker?",
      "What is overlay2 and how do union filesystems work?",
    ],
    related: ["D001", "D018", "D026"],
  },

  {
    id: "D024",
    file: "docker",
    tier: "bedrock",
    topic: "Multi-platform Builds",
    question: "How do you build Docker images for multiple CPU architectures?",
    answer: "Docker BuildKit's `buildx` subcommand supports multi-platform builds. `docker buildx build --platform linux/amd64,linux/arm64` creates images for both x86 and ARM. The result is a multi-platform manifest — `docker pull` automatically selects the correct architecture. This is critical for: Apple Silicon development (ARM) → production (x86), AWS Graviton (ARM) deployment, and Raspberry Pi.",
    quickAnswer: "`docker buildx build --platform linux/amd64,linux/arm64 --push`. Creates multi-arch manifest. docker pull auto-selects correct arch. Needs QEMU for cross-compilation or native builders.",
    example: `# Setup buildx (once)
docker buildx create --name multi-builder --use
docker buildx inspect --bootstrap   # starts the builder

# Build for multiple platforms and push to registry
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --tag my-api:1.0.0 \
  --push \           # must push — multi-platform images can't be loaded locally
  .

# Build for current platform only (no push needed)
docker buildx build --platform linux/amd64 -t my-api:amd64 --load .

# Inspect the resulting manifest
docker manifest inspect my-api:1.0.0

# In CI (GitHub Actions) — full example
# - uses: docker/setup-buildx-action@v3
# - uses: docker/build-push-action@v5
#   with:
#     platforms: linux/amd64,linux/arm64
#     push: true
#     tags: my-api:latest

# Base images must also support your target platforms
# FROM node:18-alpine supports both amd64 and arm64 ✅`,
    output: `// docker manifest inspect my-api:1.0.0
// {
//   "manifests": [
//     { "platform": { "os": "linux", "architecture": "amd64" } },
//     { "platform": { "os": "linux", "architecture": "arm64" } }
//   ]
// }`,
    explanation: "Two strategies for multi-platform builds: (1) QEMU emulation — builds ARM images on x86 using software emulation (slow for compute-heavy steps). (2) Native builders — use Docker's cloud builder or a real ARM machine as a remote builder (fast). For CI, GitHub Actions with QEMU (`docker/setup-qemu-action`) works for most Node.js apps (compilation is fast). For Go or Rust, native builders are worth it. `--push` is required because multi-arch manifests exist only in registries — your local Docker engine can only hold one architecture.",
    pitfall: "Native dependencies (node-gyp, bcrypt, sharp) may build different binaries for ARM vs x86. Test both architectures — don't assume because `npm install` works on amd64 it works on arm64. Multi-platform builds are significantly slower than single-platform due to QEMU overhead — cache aggressively in CI.",
    interviewerExpectation: {
      junior: "Know multi-platform images exist and why they matter for Apple Silicon.",
      mid: "Use `docker buildx` for multi-platform builds, configure CI to push multi-arch images.",
      senior: "Configure native remote ARM builders for performance, handle architecture-specific base images, sign multi-arch images with Cosign, and debug architecture-specific binary issues.",
    },
    realWorldUse: "Increasingly important with Apple Silicon dev machines and AWS Graviton (ARM) production servers. Teams that build on Apple M-series and deploy to x86 need this or Docker Desktop's emulation.",
    estimatedTime: "3 min",
    interviewFrequency: "Low",
    tags: ["buildx", "multi-platform", "arm64", "amd64", "cross-compilation", "manifest"],
    followUp: [
      "Why can't you `--load` a multi-platform image?",
      "What is QEMU and how does it enable cross-platform builds?",
      "How do you handle native Node.js modules in multi-platform builds?",
    ],
    related: ["D003", "D011"],
  },

  {
    id: "D025",
    file: "docker",
    tier: "bedrock",
    topic: "Networking",
    question: "How does Docker handle inter-container networking in detail?",
    answer: "When Docker creates a container on a custom bridge network, it creates a `veth` pair — one end in the container (usually `eth0`), one end on the bridge (`docker0` or custom bridge). The container's eth0 gets an IP from Docker's DHCP. Docker runs an embedded DNS server (127.0.0.11) that resolves container/service names to their IPs. Containers on the same network communicate directly; traffic to external IPs goes through NAT via iptables rules Docker manages.",
    quickAnswer: "veth pair: one end in container (eth0), one end on bridge. Docker's DNS (127.0.0.11) resolves names to IPs. Same network = direct. External traffic = NAT via iptables. Compose creates isolated bridge per project.",
    example: `# Inspect the network details
docker network inspect bridge | jq '.[0].Containers'
# → each container: IP, MAC address, endpoint

# Inside a container — see its veth
docker exec my-api ip addr
# eth0: 172.17.0.3/16  ← container's end of veth pair

# From the host — see the other end of the veth pair
ip link | grep veth
# veth8a1b2c3  ← host end, connected to docker0 bridge

# DNS resolution inside container
docker exec my-api cat /etc/resolv.conf
# nameserver 127.0.0.11  ← Docker's embedded DNS

docker exec my-api nslookup db
# Server: 127.0.0.11
# Name: db
# Address: 172.18.0.3  ← db container's IP

# Port mapping (NAT) — iptables rules added by Docker
docker run -p 8080:3000 my-api
# iptables -t nat -L DOCKER   (on host)
# → DNAT rule: host:8080 → 172.17.0.2:3000`,
    output: `// docker exec my-api nslookup api2
// Server: 127.0.0.11
// Address: 172.18.0.4
// (resolves by Compose service name, not container name)`,
    explanation: "Docker's embedded DNS resolves by service name (in Compose) or container name (with `--name`). It maintains a dynamic DNS record that updates when containers restart with new IPs. iptables MASQUERADE rules handle outbound NAT (container → internet). DNAT rules handle inbound port mapping (host port → container IP:port). This is why changing iptables rules can break Docker networking — Docker manages its own rules chain.",
    pitfall: "Containers on different Compose projects can't reach each other by name — they're on different isolated networks. To connect them: create an external network and reference it in both Compose files. Also, `--network host` on Mac/Windows goes through the hypervisor network, not the Mac's network stack — host networking behaves differently than on Linux.",
    interviewerExpectation: {
      junior: "Know containers on same network reach each other by service name.",
      mid: "Explain veth pairs, Docker DNS (127.0.0.11), and NAT for port mapping.",
      senior: "Discuss iptables chain management, overlay networking for Swarm (VXLAN), CNI plugins for Kubernetes, and network policy for microsegmentation.",
    },
    realWorldUse: "Understanding this resolves mysterious 'connection refused' errors, network policy design, and debugging inter-service communication in microservices.",
    estimatedTime: "4 min",
    interviewFrequency: "Low",
    tags: ["networking", "veth", "dns", "iptables", "bridge", "nat"],
    followUp: [
      "How does Docker's embedded DNS handle container restarts?",
      "How do you connect containers from two different Compose projects?",
      "How does overlay networking work for Docker Swarm?",
    ],
    related: ["D005", "D014"],
  },

  {
    id: "D026",
    file: "docker",
    tier: "bedrock",
    topic: "Security",
    question: "What are Docker security best practices for production?",
    answer: "Key security practices: (1) Non-root USER, (2) Read-only root filesystem (`--read-only`), (3) Drop all capabilities and add only needed ones, (4) Scan images for vulnerabilities (Trivy, Snyk), (5) Use minimal base images (Alpine, distroless), (6) No secrets in image layers, (7) Enable Docker Content Trust (signed images), (8) Limit container resources (CPU/memory), (9) Use seccomp and AppArmor profiles, (10) Keep base images updated.",
    quickAnswer: "Non-root + read-only filesystem + drop capabilities + image scanning + minimal base + no secrets in layers + resource limits + seccomp/AppArmor + content trust + updated bases.",
    example: `# Read-only filesystem — container can't write to its own filesystem
docker run --read-only my-api
# (tmp dir for runtime writes)
docker run --read-only --tmpfs /tmp --tmpfs /run my-api

# Drop all capabilities, add only what's needed
docker run \
  --cap-drop ALL \
  --cap-add NET_BIND_SERVICE \   # only if binding to port < 1024
  my-api

# Resource limits
docker run \
  --memory=256m \
  --memory-swap=256m \          # no swap (same as memory limit)
  --cpus=0.5 \
  --pids-limit=100 \            # max processes (prevent fork bomb)
  my-api

# docker-compose.yml
services:
  api:
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE
    mem_limit: 256m
    pids_limit: 100

# Image vulnerability scanning
trivy image my-api:latest
# or in CI: docker scout cves my-api:latest`,
    output: `// docker run --read-only my-api
// (crashes if app tries to write to filesystem — fix: add --tmpfs /tmp)

// trivy image my-api:latest:
// Total: 3 (CRITICAL: 0, HIGH: 1, MEDIUM: 2)`,
    explanation: "Read-only filesystem prevents an attacker from writing malicious files, installing tools, or modifying application code if they achieve code execution. Capability dropping (`--cap-drop ALL`) removes all Linux capabilities except the minimum needed — prevents privilege escalation via vulnerable system calls. Resource limits prevent a compromised container from DoS-ing the host (memory exhaustion, CPU starvation, fork bomb via `--pids-limit`). Image scanning finds known CVEs in base images and installed packages.",
    pitfall: "Security hardening often breaks apps that make assumptions about the filesystem. Test `--read-only` in staging — Node.js may try to write to `/tmp` or create cache files. Add `--tmpfs /tmp` for in-memory temp storage. Also, Docker Content Trust (DCT) can break CI workflows that pull unverified images — build your own verified base images or use Chainguard's signed images.",
    interviewerExpectation: {
      junior: "Know non-root user, image scanning, and not storing secrets in images.",
      mid: "Apply read-only filesystem, capability dropping, resource limits, and vulnerability scanning in CI.",
      senior: "Implement seccomp profiles, AppArmor policies, Falco for runtime threat detection, Docker Content Trust, and supply chain security (SBOM, Cosign).",
    },
    realWorldUse: "Container security is mandatory for PCI-DSS, SOC 2, HIPAA, and enterprise compliance. Security misconfiguration is the #1 cause of container breaches.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["security", "capabilities", "read-only", "scanning", "trivy", "resources", "seccomp"],
    followUp: [
      "What Linux capabilities does a container have by default?",
      "How do you prevent a fork bomb in a container?",
      "What is Docker Content Trust?",
    ],
    related: ["D018", "D023", "D029"],
  },

  {
    id: "D027",
    file: "docker",
    tier: "bedrock",
    topic: "Orchestration",
    question: "When do you outgrow Docker Compose and need Kubernetes?",
    answer: "Compose is for single-host orchestration. Graduate to Kubernetes when you need: (1) Multi-host deployment (Compose is single-machine), (2) Auto-scaling (Kubernetes HPA), (3) Rolling updates with zero downtime (Kubernetes rolling deployments), (4) Self-healing (Kubernetes restarts failed pods automatically), (5) Service discovery across nodes, (6) Advanced load balancing (Kubernetes Services, Ingress), (7) Secrets management (Kubernetes Secrets, Vault integration), (8) Fine-grained resource quotas per namespace.",
    quickAnswer: "Compose = single host. Kubernetes = multi-host, auto-scaling, rolling deploys, self-healing, secrets mgmt. Middle ground: Docker Swarm (simple clustering), ECS/Cloud Run (managed containers without k8s complexity).",
    example: `# Docker Compose → Kubernetes migration signals:
# - App outgrows a single server
# - Need >1 replica of a service
# - Rolling updates causing downtime
# - Manual restarts after crashes
# - Can't allocate enough resources on one machine

# Equivalent concepts:
# Compose service   → Kubernetes Deployment
# Compose network   → Kubernetes Service
# Compose volume    → Kubernetes PersistentVolumeClaim
# health check      → liveness/readiness/startup probes
# depends_on        → initContainers
# env_file          → ConfigMap / Secret
# replicas          → spec.replicas

# Kubernetes Deployment equivalent of a Compose service
# apiVersion: apps/v1
# kind: Deployment
# spec:
#   replicas: 3
#   strategy:
#     type: RollingUpdate
#     rollingUpdate:
#       maxUnavailable: 1
#       maxSurge: 1

# Simpler alternatives between Compose and full k8s:
# - AWS ECS / Fargate: managed containers, no k8s
# - Google Cloud Run: serverless containers, scales to zero
# - Docker Swarm: multi-host Compose-like (simpler than k8s)`,
    output: `// Compose: docker compose up --scale api=3  (same host, 3 containers)
// Kubernetes: kubectl scale deployment/api --replicas=3  (across nodes)`,
    explanation: "The Kubernetes learning curve is steep — teams often move too early before they need it. For small apps: a single server + Compose + PM2 for process management is sufficient and simpler to operate. Cloud Run or ECS Fargate are good intermediate steps — managed container platforms without Kubernetes operational overhead. Use Kubernetes when: you need horizontal scaling across multiple servers, you have multiple teams with separate service boundaries, or compliance requires multi-zone deployment.",
    pitfall: "Premature Kubernetes adoption adds massive operational complexity. A 3-person startup running k8s spends more time managing infrastructure than building product. Start with Compose + a single cloud VM, then graduate when pain points are real. Kubernetes is the right answer — for large enough organizations.",
    interviewerExpectation: {
      junior: "Know Compose is single-host and Kubernetes enables multi-host.",
      mid: "Map Compose concepts to Kubernetes primitives and explain when each is appropriate.",
      senior: "Evaluate Docker Swarm, ECS, Cloud Run, and k8s trade-offs for a given team size and operational maturity. Design a migration path from Compose to k8s.",
    },
    realWorldUse: "Architecture decisions with long-term operational consequences. Choosing the right orchestration tier for the team's size and the app's requirements directly affects productivity and reliability.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["kubernetes", "docker-compose", "orchestration", "scaling", "ecs", "cloud-run"],
    followUp: [
      "What is the Docker Compose equivalent of a Kubernetes Deployment?",
      "When would you choose ECS Fargate over Kubernetes?",
      "What is Docker Swarm and how does it compare to Kubernetes?",
    ],
    related: ["D007", "D012"],
  },

  {
    id: "D028",
    file: "docker",
    tier: "bedrock",
    topic: "CI/CD",
    question: "How do you optimize Docker builds in a CI/CD pipeline?",
    answer: "CI optimization strategies: (1) Registry-based layer caching — push intermediate cache layers to registry (`--cache-from`/`--cache-to`), (2) BuildKit inline caching, (3) GitHub Actions cache action for Docker layers, (4) Separate build stages so tests can fail fast, (5) Parallelize multi-stage builds with BuildKit, (6) Use `--target` to build only the needed stage per job, (7) Docker layer caching via GitHub Actions `cache` action.",
    quickAnswer: "Registry cache: `--cache-from type=registry --cache-to type=registry`. GitHub Actions: docker/build-push-action with cache-from/cache-to. Separate test stage fails fast. Build in parallel with BuildKit.",
    example: `# GitHub Actions — optimized Docker build
name: Build and Push
on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to ECR
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          platforms: linux/amd64,linux/arm64
          tags: |
            \${{ env.ECR_REGISTRY }}/my-api:\${{ github.sha }}
            \${{ env.ECR_REGISTRY }}/my-api:latest
          cache-from: type=registry,ref=\${{ env.ECR_REGISTRY }}/my-api:cache
          cache-to: type=registry,ref=\${{ env.ECR_REGISTRY }}/my-api:cache,mode=max

# Dockerfile with test stage
FROM node:18-alpine AS deps
COPY package*.json ./
RUN npm ci

FROM deps AS test
COPY . .
RUN npm test             # CI can --target test to fail fast

FROM deps AS builder
COPY . .
RUN npm run build

FROM node:18-alpine AS production
# ... (only reached if tests pass)`,
    output: `// Without caching: npm ci = 90s, total build = 3min
// With registry cache: npm ci cached = 5s, total build = 40s
// Cache hit rate depends on package.json change frequency`,
    explanation: "`mode=max` in `cache-to` saves all intermediate layers to the registry cache, not just the final image layers. This maximizes cache hits across builds. GitHub Actions `cache` action stores Docker layer tarballs in GitHub's cache storage (limited to 10GB per repo). Registry cache (ECR, GHCR) is preferred for teams — it's shared across all CI runners, has higher storage, and doesn't require a pull request to populate. `--target test` builds only up to the test stage, allowing fast failure without wasting time on the production build.",
    pitfall: "Cache poisoning: if the `latest` tag is used as cache source and someone pushes a bad image to `latest`, the cache serves stale/incorrect layers. Use a dedicated `:cache` tag separate from the deployment tag. Also, BuildKit's remote cache requires a registry that supports OCI `push` — not all registries do. ECR, GHCR, and Docker Hub support it.",
    interviewerExpectation: {
      junior: "Know that CI builds should cache Docker layers.",
      mid: "Implement registry-based caching with `cache-from`/`cache-to` in GitHub Actions, separate test and production stages.",
      senior: "Configure `mode=max` caching, parallel multi-platform builds with native ARM runners, Docker Build Cloud for shared remote builders, and measure cache hit rates.",
    },
    realWorldUse: "CI build time directly affects developer velocity. A 5-minute build vs 30-second build per commit across a team of 20 is hundreds of hours saved monthly.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["ci-cd", "github-actions", "cache", "buildkit", "registry", "optimization"],
    followUp: [
      "What's the difference between `mode=min` and `mode=max` in BuildKit cache?",
      "How do you handle secrets in a CI Docker build?",
      "What is Docker Build Cloud?",
    ],
    related: ["D008", "D011", "D016"],
  },

  {
    id: "D029",
    file: "docker",
    tier: "bedrock",
    topic: "Resource Management",
    question: "How do you set and enforce CPU and memory limits for Docker containers?",
    answer: "Set limits with `--memory` (hard limit), `--memory-swap` (swap), `--cpus` (CPU share as decimal cores), or `--cpu-shares` (relative weight). In docker-compose.yml: `mem_limit`, `cpus`. Kubernetes uses `resources.limits` and `resources.requests`. When a container exceeds memory limit, Linux OOM killer terminates the process. CPU throttling (not termination) occurs at the CPU limit. Node.js needs to know its container's memory limit — pass `--max-old-space-size` accordingly.",
    quickAnswer: "--memory=256m (hard limit, OOM kills on exceed). --cpus=0.5 (0.5 CPU core). Compose: mem_limit/cpus. OOM = process killed. CPU = throttled not killed. Node: set --max-old-space-size to ~80% of limit.",
    example: `# docker run resource limits
docker run \
  --memory=512m \             # 512MB RAM limit
  --memory-swap=512m \        # no swap (swap = memory-swap - memory)
  --memory-reservation=256m \ # soft limit (scheduler hint)
  --cpus=1.5 \                # 1.5 CPU cores
  --cpu-shares=512 \          # relative weight (default 1024)
  --pids-limit=100 \          # max processes (fork bomb protection)
  my-api

# docker-compose.yml (Compose v2)
services:
  api:
    image: my-api
    mem_limit: 512m
    memswap_limit: 512m
    cpus: 1.5
    pids_limit: 100

# Node.js — set heap to ~80% of container limit
# Dockerfile or CMD
CMD ["node", "--max-old-space-size=410", "dist/server.js"]
# 410MB ≈ 80% of 512MB limit (leaves room for non-heap memory)

# Verify limits
docker stats my-api   # live usage
docker inspect my-api | jq '.[0].HostConfig | {Memory, NanoCpus}'`,
    output: `// docker stats:
// CONTAINER  CPU %   MEM USAGE / LIMIT   MEM %
// my-api     12.5%   312MiB / 512MiB     60.9%

// If memory exceeds 512MB:
// container killed with exit code 137 (OOM killed)`,
    explanation: "Without limits, a single runaway container can consume all host resources, taking down other containers and the host itself. `--memory-swap` = total memory + swap. Setting it equal to `--memory` disables swap (recommended for latency-sensitive apps — swap causes GC pauses). `--memory-reservation` is a soft limit used by the scheduler for resource planning. Exit code 137 = SIGKILL from OOM killer — check `docker inspect <id> | jq '.[0].State.OOMKilled'` to confirm.",
    pitfall: "Node.js V8 heap defaults to ~1.5GB on 64-bit. If the container limit is 512MB but Node doesn't know, it tries to grow the heap past the limit, gets OOM killed, and crashes. Always set `--max-old-space-size` to ~75-80% of the container memory limit, leaving room for non-heap (Buffers, C++ objects, OS overhead). Set `--max-semi-space-size` as well for high-throughput services.",
    interviewerExpectation: {
      junior: "Know `--memory` and `--cpus` flags exist and what they control.",
      mid: "Set limits in docker-compose, explain OOM vs CPU throttling, and tune Node heap for container limits.",
      senior: "Discuss cgroups v2 memory.high for gradual throttling, CPU bandwidth control (cfs_period/cfs_quota), resource requests vs limits in Kubernetes, and vertical pod autoscaler.",
    },
    realWorldUse: "Production containers without limits cause noisy-neighbor problems and cascading failures. Memory limits are required for predictable performance and auto-scaling correctness.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["resources", "memory", "cpu", "limits", "oom", "cgroups", "node"],
    followUp: [
      "What is exit code 137 in Docker?",
      "How do you tune Node.js heap size for a container with a 512MB limit?",
      "What's the difference between `--memory` and `--memory-reservation`?",
    ],
    related: ["D023", "D026"],
  },

  {
    id: "D030",
    file: "docker",
    tier: "bedrock",
    topic: "Optimization",
    question: "What are distroless images and when should you use them?",
    answer: "Distroless images (from Google) contain only the application runtime — no shell, no package manager, no Linux utilities. The image is minimal: just libc, SSL certs, timezone data, and the language runtime. Benefits: drastically smaller attack surface (no shell to exploit, no wget/curl to download malware), smaller image size, pass many security scanners cleanly. Trade-off: no interactive debugging (`exec` into a shell is impossible). Use for production; keep a debug variant with a shell.",
    quickAnswer: "Distroless = only runtime, no shell/tools. Smaller attack surface, pass security scanners. Can't exec -it into shell. Use in production. Maintain `:debug` tag variant with busybox for emergencies.",
    example: `# Standard multi-stage with distroless final stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Distroless Node.js runtime — no shell!
FROM gcr.io/distroless/nodejs18-debian12
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Must use exec form (no shell available to run CMD)
CMD ["dist/server.js"]   # distroless runs: node dist/server.js

# Chainguard alternative (more frequently updated, CVE-free)
FROM cgr.dev/chainguard/node:latest-dev AS builder
# ... (same pattern)
FROM cgr.dev/chainguard/node:latest

# Debug variant — for emergencies
FROM gcr.io/distroless/nodejs18-debian12:debug
# → has busybox shell, can exec -it

# Size comparison
# node:18-alpine        174MB
# distroless/nodejs18   ~120MB
# chainguard/node       ~95MB`,
    output: `// docker exec -it distroless-container sh
// Error: exec: "sh": executable file not found in $PATH

// docker exec -it distroless-container:debug sh
// (busybox shell — works for debug variant)

// trivy scan distroless:
// Total: 0 (CRITICAL: 0, HIGH: 0)  ✅`,
    explanation: "Distroless images use Debian as the base but strip everything except runtime essentials. Google's distroless and Chainguard's images are both good options. Chainguard images are rebuilt daily with fresh base packages, often achieving zero known CVEs (as of scan date). The `:debug` tag adds busybox — enough for basic debugging. Without a shell, traditional debugging (`exec -it ... sh`) doesn't work. Use ephemeral debug containers in Kubernetes (`kubectl debug`) or `docker cp` to extract files for debugging.",
    pitfall: "Distroless images don't have `sh`, which means `CMD npm start` (shell form) won't work — there's no shell to parse it. You must use exec form (`CMD [\"node\", \"server.js\"]`). Also, some npm packages that run shell scripts during install or at runtime will fail. Verify your app works end-to-end with the distroless image in staging before production.",
    interviewerExpectation: {
      junior: "Know distroless exists and its main benefit (smaller attack surface).",
      mid: "Implement distroless in multi-stage build, understand why exec form is required, and handle the no-shell debugging limitation.",
      senior: "Compare gcr.io/distroless vs Chainguard vs Alpine for security posture, implement SBOM generation, use Cosign for image signing, and set up Kubernetes ephemeral debug containers as a distroless debugging strategy.",
    },
    realWorldUse: "Security-conscious production environments, compliance-heavy industries (fintech, healthcare), and teams that need to pass container security scans with minimal findings.",
    estimatedTime: "3 min",
    interviewFrequency: "Low",
    tags: ["distroless", "security", "chainguard", "attack-surface", "minimal-images", "alpine"],
    followUp: [
      "How do you debug a distroless container?",
      "What's the difference between gcr.io/distroless and Chainguard images?",
      "Why does exec form CMD matter more for distroless than for Alpine?",
    ],
    related: ["D018", "D019", "D026"],
  },

];
