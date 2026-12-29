# Uosef Abd El Hakem — Network & Infrastructure Engineer

Network & Infrastructure Engineer with 7+ years of experience across enterprise
networks, systems administration, and cloud infrastructure — and a habit of
turning repetitive operational work into automation tools.

Across that time I have supported **100+ clients** and **1,000+ devices**,
completed **3 Oracle Cloud (OCI) migrations**, and resolved **500+ tickets**
through structured ITSM workflows.

**Core skills:** Cisco routing & switching · Linux administration · Windows
Server / Active Directory · Python · PowerShell · Oracle Cloud (OCI) · Azure ·
AWS · network monitoring · ticketing / ITSM · TCP/IP · VLANs · DHCP / DNS

## What this repository contains

| Path | What it is |
| --- | --- |
| `client/`, `server/` | Portfolio website built with React, TypeScript, and Vite (Express server for production serving) |
| [`projects/infrapulse/`](./projects/infrapulse) | **InfraPulse** — a dependency-free Python TCP health checker for infrastructure services |

## Featured project: InfraPulse

InfraPulse checks whether TCP services are reachable, measures connection
latency, classifies each target as up, degraded, or down, and reports the
result in a form that works both at a terminal and inside automation. It uses
only the Python standard library — nothing to install.

### Check targets from the command line

Pass one or more `--target NAME=HOST:PORT` arguments. `--timeout` sets the
per-target connection timeout in seconds, and `--slow-threshold-ms` sets the
latency above which a reachable target is classified as slow:

```bash
python3 projects/infrapulse/health_check.py \
  --target dns=1.1.1.1:53 \
  --target https=example.com:443 \
  --timeout 1.5 \
  --slow-threshold-ms 500
```

### Check targets from a config file

For a fixed set of services, keep the target list in a JSON or TOML config
file and point InfraPulse at it with `--config`:

```bash
python3 projects/infrapulse/health_check.py --config targets.json
```

### Machine-readable output

Add `--json` to emit structured JSON instead of the human-readable summary,
for use in scripts, cron jobs, and monitoring pipelines:

```bash
python3 projects/infrapulse/health_check.py \
  --target https=example.com:443 \
  --json
```

### History and webhook alerting

Pass `--history-db PATH` to record every check in a SQLite database (history
recording is off unless this flag or the config `history_db` key is set).
Review past runs — per-target uptime and the most recent checks — with the
`history` subcommand (equivalently `--history`); `--limit N` controls how
many recent checks are shown, and `--json` makes the report machine-readable:

```bash
python3 projects/infrapulse/health_check.py \
  --target https=example.com:443 \
  --history-db infrapulse-history.db
python3 projects/infrapulse/health_check.py history \
  --history-db infrapulse-history.db --limit 20
```

When a run finishes with any target slow or down, InfraPulse can POST a JSON
alert to a webhook, so failures reach the tools a team already watches
instead of sitting in a terminal nobody is reading. Set the endpoint with
`--webhook-url URL`, the `INFRAPULSE_WEBHOOK_URL` environment variable, or
the config `webhook_url` key (flag, then environment, then config):

```bash
export INFRAPULSE_WEBHOOK_URL="https://hooks.example.net/your-endpoint"
python3 projects/infrapulse/health_check.py --config targets.json
```

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every target is up (or, in history mode, the report was printed) |
| `1` | At least one target is slow or down |
| `2` | Usage or configuration error |

Full CLI and config reference: [`projects/infrapulse/README.md`](./projects/infrapulse/README.md).

### Run the InfraPulse tests

```bash
python3 -m unittest discover -s projects/infrapulse/tests
```

## Tech stack

- **Portfolio site:** React, TypeScript, Vite, Tailwind CSS, Express
- **InfraPulse:** Python 3 (standard library only), `unittest`
- **Tooling:** pnpm, GitHub Actions CI (Python tests + site typecheck and build)

## Run the portfolio site locally

Requires Node.js 22 and pnpm.

```bash
pnpm install   # install dependencies
pnpm dev       # start the development server
pnpm check     # typecheck with tsc --noEmit
pnpm build     # production build into dist/
```

## Background

Training and course completions in Cisco networking and cybersecurity
career paths, Linux administration, and Python support the hands-on work
above.

## Contact

- LinkedIn: [linkedin.com/in/uosef-abdelhakem](https://www.linkedin.com/in/uosef-abdelhakem)
- GitHub: [github.com/UosefLoufy](https://github.com/UosefLoufy)

## License

MIT — see [LICENSE](./LICENSE).
