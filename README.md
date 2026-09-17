# Uosef Abdelhakem — Network & Systems Engineer

Professional portfolio for **Uosef Abdelhakem**, focused on network engineering, systems administration, IT infrastructure, POS operations, and Oracle Cloud support.

## What this portfolio demonstrates

- Practical infrastructure thinking across on-premises and cloud environments.
- Network and systems troubleshooting, documentation, and operational awareness.
- A privacy-safe professional presentation: no date of birth, marital status, or other private profile data is published.
- A small, runnable project that translates infrastructure experience into code.

## Featured project: InfraPulse

[`projects/infrapulse`](./projects/infrapulse) is a lightweight Python command-line health checker for TCP services. It checks configured endpoints, measures connection latency, classifies service state, and prints an operational summary.

The project is intentionally dependency-free and uses only Python's standard library. It is a **portfolio demo**, not a production monitoring platform and does not connect to any private customer environment.

### Run it

```bash
python3 projects/infrapulse/health_check.py
```

Check custom services without editing the source:

```bash
python3 projects/infrapulse/health_check.py \
  --target dns=1.1.1.1:53 \
  --target https=example.com:443 \
  --timeout 1.5
```

## Technology

- React + TypeScript + Vite
- Tailwind CSS
- Python standard library
- SVG-based operational visualization

## Links

- Portfolio: [yousef-network-systems-portfolio](https://github.com/UosefLoufy/yousef-network-systems-portfolio)
- GitHub profile: [UosefLoufy](https://github.com/UosefLoufy)
- LinkedIn: [Uosef Abdelhakem](https://www.linkedin.com/in/uosef-abdelhakem)

## Disclaimer

All metrics displayed in the visual dashboard are illustrative demo values. The portfolio does not claim live access to production systems, customer data, or confidential infrastructure.
