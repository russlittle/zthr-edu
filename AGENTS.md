# ZTHR EDU — Factory Governance Rule

## MANDATORY FACTORY EXECUTION RULE
- **ALL BUILDS RUN THROUGH `zthr-factory`. PERIOD.**
- No new application surface or major feature may be authored in `zthr-edu` without first:
  1. Locking the Intent & 224-Feature Common-Core Spec in `russlittle/zthr-factory` (`agm/src/mcp_server.ts` via `propose_amendment` + `submit_approval`).
  2. Binding official `zthr-factory/intent/catalog/catalog.json` blocks (`auth-guard`, `rbac`, `audit`, `validate`, `workflow`, `reports`, `booking`, `costmeter`, etc.) to `zthr-edu`.
  3. Passing Metrology & full regression gates (`node --experimental-sqlite --test test/*.test.ts`).
- Building outside the Factory without explicit principal approval is a **hard failure**.
