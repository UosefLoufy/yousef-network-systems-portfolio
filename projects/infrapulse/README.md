# InfraPulse

InfraPulse is a small, dependency-free Python command-line tool that checks whether configured TCP services are reachable and reports connection latency.

It is designed as a compact portfolio project around real infrastructure workflows: define an endpoint, observe its state, record the signal, and communicate the result clearly.

## Why this project belongs in the portfolio

The project demonstrates:

- Basic network connectivity troubleshooting.
- Timeout handling and operational failure classification.
- Measurement of connection latency.
- A clear health summary suitable for a first-line operations check.
- Defensive input validation without third-party packages.

## Run

From the repository root:

```bash
python3 projects/infrapulse/health_check.py
```

Use custom endpoints:

```bash
python3 projects/infrapulse/health_check.py \
  --target dns=1.1.1.1:53 \
  --target https=example.com:443 \
  --timeout 1.5
```

The command exits with status `0` when all services are reachable and `1` when one or more checks fail, which makes it suitable for a simple shell or CI check.

## Example output

```text
InfraPulse · TCP service health check
========================================================================
SERVICE  STATUS   LATENCY  ENDPOINT
------------------------------------------------------------------------
dns      UP        18.4 ms  1.1.1.1:53 · TCP connection accepted
https    UP        42.7 ms  example.com:443 · TCP connection accepted
------------------------------------------------------------------------
SUMMARY  2/2 services available · health 100.0%
```

## Scope and limitations

This is an educational portfolio demo. It performs TCP reachability checks only; it does not authenticate, inspect application health, collect production telemetry, or access customer systems. The visual dashboard in the portfolio uses illustrative values and is separate from this command-line demo.
