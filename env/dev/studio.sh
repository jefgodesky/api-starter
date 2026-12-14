#!/bin/bash
docker compose -f env/dev/compose.yaml exec api-v1 sh -c \
  "FORCE_COLOR=1 pnpm drizzle-kit studio --host 0.0.0.0 | sed 's/?host=0\.0\.0\.0//'"
