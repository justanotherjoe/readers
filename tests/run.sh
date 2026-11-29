#!/bin/sh
# Rebuild the fixtures from the current build, then run every jsdom suite.
# Without this the suites can pass against a stale /tmp page, which has happened.
set -e
cd /home/claude/readers && python3 build.py >/dev/null
python3 - <<'PY'
import re
s=open('/home/claude/readers/index.html').read()
m=re.search(r"const SB_URL=['\"]([^'\"]*)['\"],\s*SB_KEY=['\"]([^'\"]*)['\"]",s)
open('/tmp/test_local.html','w').write(s.replace(m.group(1),'',1).replace(m.group(2),'',1))
open('/tmp/test_cloud.html','w').write(s.replace(m.group(1),'http://x',1).replace(m.group(2),'k',1))
PY
cd /home/claude/jstest
for t in smoke3 cloud invite lanes v3; do printf "%-8s " "$t"; node "$t.js" 2>&1 | tail -1; done
