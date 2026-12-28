"""Core marketing math for the Command Center.

Pure functions, no dependencies, so the same formulas can be ported to the
front end and tested here. Every function states its inputs and units.
"""
from __future__ import annotations


def ibev(cost: float, margin: float = 1.0) -> float:
    """Incremental Break-Even Volume for one campaign.

    cost: campaign cost in dollars.
    margin: share of each sales dollar that counts toward repaying the cost.
        1.0 = gross sales (a 10,000 dollar video needs 10,000 of sales).
        0.70 = after a 30 percent platform fee.
    Returns the sales volume in dollars needed to break even.
    """
    if cost < 0:
        raise ValueError("cost must be zero or more")
    if not 0 < margin <= 1:
        raise ValueError("margin must be greater than 0 and at most 1")
    return cost / margin


def margin_from_fee(fee: float) -> float:
    """Convert a platform fee (0.30 = 30 percent) into a margin factor."""
    if not 0 <= fee < 1:
        raise ValueError("fee must be at least 0 and below 1")
    return 1.0 - fee


def ibev_ladder(rounds, margin: float = 1.0, carry_deficit: bool = True):
    """Run IBEV across successive campaign rounds (the "run in rounds" part).

    rounds: list of (cost, attributed_sales) tuples in order.
    carry_deficit: if True, a round must also recover any cumulative deficit
        from earlier rounds before it counts as a success.
    Returns one dict per round with ibev, coverage, net and cumulative_net.
    """
    out, cum = [], 0.0
    for i, (cost, sales) in enumerate(rounds, start=1):
        deficit = max(0.0, -cum) if carry_deficit else 0.0
        target = ibev(cost, margin) + deficit / margin
        net = sales * margin - cost
        cum += net
        out.append({
            "round": i,
            "cost": cost,
            "sales": sales,
            "ibev": ibev(cost, margin),
            "target_with_carry": target,
            "coverage": sales / ibev(cost, margin) if cost else 0.0,
            "net": net,
            "cumulative_net": cum,
        })
    return out


def break_even_cpi(cost: float, margin: float, aov: float, orders_per_payer: float, conv: float) -> float:
    """Highest CPI that still lets a campaign break even.

    Each install yields conv * orders_per_payer * aov * margin of repaid value.
    """
    value_per_install = conv * orders_per_payer * aov * margin
    return value_per_install


def cac(spend: float, new_payers: float) -> float:
    return spend / new_payers


def ltv(arppu_monthly: float, payer_retention: float, months: int = 12, margin: float = 0.70) -> float:
    return sum(arppu_monthly * margin * payer_retention ** m for m in range(months))


def arpu(revenue: float, active_users: float) -> float:
    return revenue / active_users


def payback_months(spend: float, payers_per_month: float, arppu: float, payer_retention: float,
                   margin: float = 0.70, horizon: int = 24):
    cum = 0.0
    for m in range(horizon):
        cum += payers_per_month * arppu * margin * payer_retention ** m
        if cum >= spend:
            return m + 1
    return None
