# Formulas

Code: `harness/formulas.py`. Tests: `tests/test_formulas.py`.

## IBEV (Incremental break-even volume, run in rounds)
IBEV = cost divided by margin.
- Gross basis: margin 1.0. A 10,000 dollar video needs 10,000 dollars of sales.
- Net basis: margin = 1 minus platform fee. At 30 percent fee, IBEV is 14,285.71.
- Contribution basis: margin set by the user.

| Cost | Margin | IBEV |
|---|---|---|
| 10,000 | 1.00 | 10,000.00 |
| 10,000 | 0.70 | 14,285.71 |
| 10,000 | 0.85 | 11,764.71 |
| 10,000 | 0.88 | 11,363.64 |

## Iteration ladder
Round target = (round cost plus any earlier deficit) divided by margin. Cumulative net = total sales times margin minus total cost. The "next round must sell" figure includes the deficit.

## Break-even CPI
conversion x orders per payer x average order value x margin.

## CAC
Spend divided by new payers. Blended CAC divides by all installs times conversion, including organic.

## LTV (12 month)
Sum over months of ARPPU x margin x payer retention to the power of month index.

## ARPU and ARPPU
ARPU = revenue divided by active players. ARPPU = revenue divided by paying players.

## Payback
First month when cumulative margin per player reaches CAC.

## ROAS
Revenue divided by spend. Say gross or net.

## MAU, DAU/MAU
MAU = unique active players in 30 days. Stickiness = DAU divided by MAU.

## Share of voice (Lorcana Pulse)
Lorcana mentions divided by the sum of mentions for Lorcana and the chosen comparison set, over the same window and sources. Always labeled with the sources used. Synthetic until real connectors run.

## Weakest tag
Order: TBA, assumed, synthetic, researched. The result of a calculation takes the weakest tag of its inputs.

Live counts used: YouTube search results for each name over the past week (an approximate figure from the service) and Twitch viewers at the moment of fetching (first hundred streams per game). Reddit has no collector yet.
