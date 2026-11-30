from datetime import date
from decimal import Decimal

from app.services.analytics_service import (
    add_cycle,
    analytics,
    annual_estimate,
    monthly_equivalent,
    next_renewal,
)


def subscription(**changes):
    item = {
        'subscription_id': 'S1',
        'name': 'Example',
        'category': 'Software',
        'amount': '120',
        'billing_cycle': 'Yearly',
        'next_payment_date': '2026-01-31',
        'last_reviewed_date': '2026-01-01',
        'status': 'Active',
    }
    item.update(changes)
    return item


def test_all_supported_cycles_have_correct_estimates():
    assert monthly_equivalent(subscription(amount=10, billing_cycle='Monthly')) == Decimal('10')
    assert monthly_equivalent(subscription(amount=30, billing_cycle='Quarterly')) == Decimal('10')
    assert monthly_equivalent(subscription(amount=60, billing_cycle='Half-yearly')) == Decimal('10')
    assert monthly_equivalent(subscription(amount=120, billing_cycle='Yearly')) == Decimal('10')
    assert annual_estimate(subscription(amount=60, billing_cycle='Half-yearly')) == Decimal('120')


def test_cycle_addition_clamps_month_end_without_skipping_months():
    assert add_cycle(date(2026, 1, 31), 'Monthly') == date(2026, 2, 28)
    assert add_cycle(date(2026, 8, 31), 'Half-yearly') == date(2027, 2, 28)


def test_next_renewal_rolls_schedule_forward_from_past_date():
    item = subscription(billing_cycle='Quarterly', next_payment_date='2026-01-31')
    assert next_renewal(item, date(2026, 8, 1)) == date(2026, 10, 30)


def test_analytics_excludes_paused_and_cancelled_and_marks_review_candidates():
    items = [
        subscription(amount=10, billing_cycle='Monthly', last_reviewed_date='2026-01-01'),
        subscription(subscription_id='S2', amount=100, billing_cycle='Yearly', status='Paused'),
        subscription(subscription_id='S3', amount=50, billing_cycle='Half-yearly', status='Cancelled'),
        subscription(subscription_id='S4', name='Example!', amount=20, billing_cycle='Monthly',
                     last_reviewed_date='2025-01-01'),
    ]
    result = analytics(items, date(2026, 4, 1))
    assert result['monthly_estimate'] == Decimal('30')
    assert result['annual_estimate'] == Decimal('360')
    assert result['potential_annual_savings'] == Decimal('360')
    assert len(result['duplicate_groups']) == 1
    assert {item['subscription_id'] for item in result['duplicate_groups'][0]} == {'S1', 'S4'}
