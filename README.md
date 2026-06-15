# CONCORD

An AI-judged, evolving alliance network on GenLayer. Found a faction, propose a pact to another faction, and an injection-resistant language-model arbiter rules the alliance FORGE, STRAINED, or REJECT under validator consensus. Only credible, mutually beneficial pacts light a new edge on a living constellation of treaties, and every ruling settles on-chain.

## Why GenLayer

The AI judgment is the settlement, not a cosmetic layer. Whether a proposed alliance is mutually beneficial and credible is a subjective call that no deterministic API can make, yet it must be reproducible enough for many validators to agree. The arbiter decides the verdict and a strength, validators independently re-run the judgment and must agree on the verdict exactly and the strength within tolerance, and deterministic backstops then settle exactly which edge (if any) the network draws. No deposits, no custody: the Intelligent Contract holds every faction, pact, and chronicle entry while a static frontend stages the live consensus.

## Contract

`contracts/contract.py` , class `Concord`.

State:
- `factions: TreeMap[str, str]` , faction id to a JSON record
- `faction_by_owner: TreeMap[str, str]` , one faction per address
- `pacts: TreeMap[str, str]` , undirected edge keyed by the two faction ids sorted and joined with a pipe
- `chronicle: DynArray[str]` , every ruling in order
- counters: `total_pacts`, `seq`

Methods:
- `found_faction(name, creed)` , deterministic, no LLM. Guards name 1-40 and creed 1-200, enforces one faction per address, indexes the owner.
- `propose_pact(to_faction, terms)` , the AI consensus write. Deterministic guards run first (sender owns a faction, target exists, target is not self, terms 1-300). One nondeterministic round runs the arbiter, the validator re-runs and compares the verdict exactly and the strength within tolerance `abs(a-b) <= max(15, (15*max(a,b))//100)`. Deterministic backstop: REJECT writes no edge, STRAINED caps strength at 40, FORGE keeps it; the edge strength only ever increases.
- views: `get_stats`, `get_factions(start)`, `get_pacts(start)`, `get_chronicle(start)`.

The arbiter prompt treats the proposed terms as untrusted data and resists prompt injection. The contract never uses `strict_eq` on the LLM, never uses floats, and never transfers value.

### Validate and test

```
genvm-lint lint contracts/contract.py --json
gltest tests/integration/ -v -s --network studionet
```

The integration test founds two factions from two different accounts, proposes a credible mutually-beneficial pact, and asserts the consensus write succeeds, the faction count is two, and the graph reflects the resulting edge.

## Frontend

`frontend/` , Next.js 14 static export for Cloudflare Pages (no basePath, served from root).

- Art direction: a strategic war-room with a living, force-directed alliance network graph rendered on a devicePixelRatio-aware 2D canvas (spring and repulsion layout, requestAnimationFrame, paused when the tab is hidden, frozen under prefers-reduced-motion).
- Chain plumbing reuses the verified genlayer-js patterns: `createClient` on `testnetBradbury`, RPC retry with backoff, polling that survives `LEADER_TIMEOUT` and `VALIDATORS_TIMEOUT`, a leader-draft peek surfaced during consensus, wallet add/switch to chain 0x107D (4221), and a 90s read poll that pauses while a transaction is in flight.
- Every button hits the live contract; there is no mock data.

```
cd frontend
npm run build   # produces out/index.html
```

In `frontend/src/lib/contract.ts`, set `CONTRACT_ADDRESS` and `DEPLOY_TX` to the deployed values (they ship as all-zero placeholders).

## Scripts

```
node scripts/no-emoji.js   # prints: No emojis - clean.
```
