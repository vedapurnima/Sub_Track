"""Pure subscription analytics for estimated recurring spend.

These functions deliberately use subscription schedules only. They never
create or infer payment-history records.
"""

from __future__ import annotations

import calendar
import re
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from typing import Any

CYCLE_MONTHS = {
    'Monthly': 1,
    'Quarterly': 3,
    'Half-yearly': 6,
    'Yearly': 12,
}


def _amount(item: dict[str, Any]) -> Decimal:
    value = re.sub(r'[^\d.,-]', '', str(item.get('amount', '0'))).replace(',', '')
    try:
        return Decimal(value)
    except Exception:
        return Decimal('0')


def is_active(item: dict[str, Any]) -> bool:
    return str(item.get('status', '')).strip().casefold() == 'active'


def monthly_equivalent(item: dict[str, Any]) -> Decimal:
    months = CYCLE_MONTHS.get(str(item.get('billing_cycle', '')).strip(), 1)
    return _amount(item) / months


def annual_estimate(item: dict[str, Any]) -> Decimal:
    return monthly_equivalent(item) * 12


def _parse_date(value: Any) -> date | None:
    try:
        return date.fromisoformat(str(value).strip())
    except (TypeError, ValueError):
        return None


def add_cycle(value: date, cycle: str) -> date:
    if cycle == 'Weekly':
        return value + timedelta(days=7)
    months = CYCLE_MONTHS.get(cycle, 1)
    month_index = value.year * 12 + value.month - 1 + months
    year, month_index = divmod(month_index, 12)
    month = month_index + 1
    return date(year, month, min(value.day, calendar.monthrange(year, month)[1]))


def next_renewal(item: dict[str, Any], today: date | None = None) -> date | None:
    renewal = _parse_date(item.get('next_payment_date'))
    if renewal is None:
        return None
    today = today or date.today()
    while renewal < today:
        renewal = add_cycle(renewal, str(item.get('billing_cycle', 'Monthly')))
    return renewal


def category_totals(items: list[dict[str, Any]]) -> dict[str, Decimal]:
    totals: defaultdict[str, Decimal] = defaultdict(Decimal)
    for item in items:
        if is_active(item):
            totals[str(item.get('category') or 'Other')] += monthly_equivalent(item)
    return dict(totals)


def duplicate_groups(items: list[dict[str, Any]]) -> list[list[dict[str, Any]]]:
    groups: defaultdict[str, list[dict[str, Any]]] = defaultdict(list)
    for item in items:
        name = re.sub(r'[^a-z0-9]+', ' ', str(item.get('name', '')).casefold()).strip()
        if name:
            groups[name].append(item)
    return [group for group in groups.values() if len(group) > 1]


def review_suggestions(
    items: list[dict[str, Any]],
    today: date | None = None,
    review_after_days: int = 60,
) -> list[dict[str, Any]]:
    today = today or date.today()
    suggestions = []
    for item in items:
        if not is_active(item):
            continue
        reviewed = _parse_date(item.get('last_reviewed_date'))
        if reviewed is None or (today - reviewed).days > review_after_days:
            suggestions.append(item)
    return suggestions


def analytics(items: list[dict[str, Any]], today: date | None = None) -> dict[str, Any]:
    active = [item for item in items if is_active(item)]
    return {
        'monthly_estimate': sum((monthly_equivalent(item) for item in active), Decimal()),
        'annual_estimate': sum((annual_estimate(item) for item in active), Decimal()),
        'category_monthly_estimates': category_totals(items),
        'upcoming_renewals': [
            {'subscription_id': item.get('subscription_id'), 'date': next_renewal(item, today)}
            for item in active
            if next_renewal(item, today) is not None
        ],
        'duplicate_groups': duplicate_groups(active),
        'review_suggestions': review_suggestions(items, today),
        'potential_annual_savings': sum(
            (annual_estimate(item) for item in review_suggestions(items, today)),
            Decimal(),
        ),
    }
