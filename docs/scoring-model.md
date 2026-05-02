# Scoring Model

Credit score range: **0 – 1000**

| Factor               | Weight | Source              |
|----------------------|--------|---------------------|
| Repayment history    | 40%    | On-chain loan records |
| Account age          | 20%    | Stellar account data  |
| Transaction volume   | 20%    | Horizon API           |
| Social endorsements  | 20%    | Trust graph (Neo4j)   |

## Endorsement Slashing
If a borrower defaults, each endorser loses `default_amount / endorser_count` reputation points.
