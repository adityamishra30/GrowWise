#!/usr/bin/env python3
"""
GrowWise Engine - Independent Golden Benchmark Generator
Implemented in Python standard library only.
Generates test/golden.json containing exact expected outputs for 8+ scenarios.
"""
import json
import math
import os
from pathlib import Path


def get_inflation_deflator(inflation_pct, month):
    i = inflation_pct / 100.0
    if month == 0:
        return 1.0
    return math.pow(1.0 + i, -month / 12.0)


def build_deposit_schedule(initial_lumpsum, monthly_deposit, tenure_months, step_up_pct, annual_cap=None):
    deposits = [0.0] * tenure_months
    step_up_dec = step_up_pct / 100.0
    num_years = math.ceil(tenure_months / 12.0)
    rejected = 0.0

    for year in range(num_years):
        start_m = year * 12
        end_m = min(start_m + 12, tenure_months)
        year_factor = math.pow(1.0 + step_up_dec, year)
        accepted_in_year = 0.0

        for k in range(start_m, end_m):
            requested = monthly_deposit * year_factor
            if k == 0:
                requested += initial_lumpsum

            if annual_cap is not None:
                remaining_cap = max(0.0, annual_cap - accepted_in_year)
                accepted = min(requested, remaining_cap)
                rejected += requested - accepted
                accepted_in_year += accepted
                deposits[k] = accepted
            else:
                deposits[k] = requested

    return deposits, rejected


def monthly_xirr(deposits, terminal_value, tenure_months):
    if tenure_months <= 0 or terminal_value <= 0:
        return 0.0
    non_zero = [d for d in deposits if d > 0]
    if len(non_zero) == 1 and deposits[0] > 0:
        return math.pow(terminal_value / deposits[0], 12.0 / tenure_months) - 1.0

    low = -0.99
    high = 5.0

    def f(x):
        fv = 0.0
        for k, d in enumerate(deposits):
            if d > 0:
                fv += d * math.pow(1.0 + x, tenure_months - k)
        return fv - terminal_value

    for _ in range(100):
        mid = (low + high) / 2.0
        f_mid = f(mid)
        if abs(f_mid) < 1e-9 or (high - low) < 1e-12:
            return math.pow(1.0 + mid, 12.0) - 1.0
        if f_mid > 0:
            high = mid
        else:
            low = mid

    return math.pow(1.0 + ((low + high) / 2.0), 12.0) - 1.0


def run_bank_model(deposits, rate_pct, credit_every_months, slab_rate, is_exempt, inflation_pct):
    N = len(deposits)
    rate_dec = rate_pct / 100.0
    monthly_rate = rate_dec / 12.0
    effective_tax = 0.0 if is_exempt else slab_rate * 1.04

    # Untaxed run
    b_h, a_h = 0.0, 0.0
    headline_series = [0.0] * (N + 1)
    for m in range(N):
        b_h += deposits[m]
        headline_series[m] = b_h + a_h
        a_h += b_h * monthly_rate
        if (m + 1) % credit_every_months == 0:
            b_h += a_h
            a_h = 0.0
    headline_series[N] = b_h + a_h

    # Taxed run
    b_t, a_t = 0.0, 0.0
    interest_in_year = 0.0
    post_tax_series = [0.0] * (N + 1)

    for m in range(N):
        b_t += deposits[m]
        post_tax_series[m] = b_t + a_t - (effective_tax * interest_in_year)
        month_int = b_t * monthly_rate
        a_t += month_int
        interest_in_year += month_int

        if (m + 1) % credit_every_months == 0:
            b_t += a_t
            a_t = 0.0

        if not is_exempt and (m + 1) % 12 == 0:
            b_t -= effective_tax * interest_in_year
            interest_in_year = 0.0

    post_tax_series[N] = b_t + a_t - (0.0 if is_exempt else effective_tax * interest_in_year)

    # Series & metrics
    series = []
    cum_invested = 0.0
    for m in range(N + 1):
        if m < N:
            cum_invested += deposits[m]
        post_tax = post_tax_series[m]
        real_val = post_tax * get_inflation_deflator(inflation_pct, m)

        # Real invested
        real_inv = 0.0
        limit = m if m < N else N - 1
        for k in range(limit + 1):
            real_inv += deposits[k] * get_inflation_deflator(inflation_pct, k)

        series.append({
            "month": m,
            "invested": round(cum_invested, 6),
            "headlineValue": round(headline_series[m], 6),
            "postTaxValue": round(post_tax, 6),
            "realValue": round(real_val, 6),
            "realInvested": round(real_inv, 6),
        })

    tot_inv = sum(deposits)
    final_head = headline_series[N]
    final_post = post_tax_series[N]
    final_real = series[N]["realValue"]
    final_real_inv = series[N]["realInvested"]

    hxirr = monthly_xirr(deposits, final_head, N)
    pxirr = monthly_xirr(deposits, final_post, N)
    real_ret = (1.0 + pxirr) / (1.0 + inflation_pct / 100.0) - 1.0

    return {
        "series": series,
        "summary": {
            "totalInvested": round(tot_inv, 6),
            "headlineValue": round(final_head, 6),
            "headlineProfit": round(final_head - tot_inv, 6),
            "postTaxValue": round(final_post, 6),
            "postTaxProfit": round(final_post - tot_inv, 6),
            "taxImpact": round(final_head - final_post, 6),
            "realValue": round(final_real, 6),
            "realInvested": round(final_real_inv, 6),
            "realProfit": round(final_real - final_real_inv, 6),
            "headlineXirr": round(hxirr, 6),
            "postTaxXirr": round(pxirr, 6),
            "realReturn": round(real_ret, 6),
        }
    }


def run_equity_model(deposits, annual_rate, expense_ratio, inflation_pct, ltcg_rate=0.125, ltcg_exempt=125000.0, stcg_rate=0.20):
    N = len(deposits)
    net_rate = (annual_rate - expense_ratio) / 100.0
    monthly_rate = math.pow(1.0 + max(-0.99, net_rate), 1.0 / 12.0) - 1.0

    series = []
    cum_invested = 0.0

    for m in range(N + 1):
        if m < N:
            cum_invested += deposits[m]
        limit = m if m < N else N - 1

        head_val = 0.0
        ltcg = 0.0
        stcg = 0.0

        for k in range(limit + 1):
            amt = deposits[k]
            if amt <= 0:
                continue
            held = m - k
            lot_val = amt * math.pow(1.0 + monthly_rate, held)
            head_val += lot_val
            gain = max(0.0, lot_val - amt)
            # Section 2(42A): short-term is "not more than" 12 months, so a lot
            # held for exactly 12 months is STCG.
            if held > 12:
                ltcg += gain
            else:
                stcg += gain

        taxable_ltcg = max(0.0, ltcg - ltcg_exempt)
        base_tax = taxable_ltcg * ltcg_rate + stcg * stcg_rate
        total_tax = base_tax * 1.04
        post_tax = head_val - total_tax

        real_val = post_tax * get_inflation_deflator(inflation_pct, m)

        real_inv = 0.0
        for k in range(limit + 1):
            real_inv += deposits[k] * get_inflation_deflator(inflation_pct, k)

        series.append({
            "month": m,
            "invested": round(cum_invested, 6),
            "headlineValue": round(head_val, 6),
            "postTaxValue": round(post_tax, 6),
            "realValue": round(real_val, 6),
            "realInvested": round(real_inv, 6),
        })

    tot_inv = sum(deposits)
    final_head = series[N]["headlineValue"]
    final_post = series[N]["postTaxValue"]
    final_real = series[N]["realValue"]
    final_real_inv = series[N]["realInvested"]

    hxirr = monthly_xirr(deposits, final_head, N)
    pxirr = monthly_xirr(deposits, final_post, N)
    real_ret = (1.0 + pxirr) / (1.0 + inflation_pct / 100.0) - 1.0

    return {
        "series": series,
        "summary": {
            "totalInvested": round(tot_inv, 6),
            "headlineValue": round(final_head, 6),
            "headlineProfit": round(final_head - tot_inv, 6),
            "postTaxValue": round(final_post, 6),
            "postTaxProfit": round(final_post - tot_inv, 6),
            "taxImpact": round(final_head - final_post, 6),
            "realValue": round(final_real, 6),
            "realInvested": round(final_real_inv, 6),
            "realProfit": round(final_real - final_real_inv, 6),
            "headlineXirr": round(hxirr, 6),
            "postTaxXirr": round(pxirr, 6),
            "realReturn": round(real_ret, 6),
        }
    }


def main():
    scenarios = {}

    # Scenario 1: FD ₹10,000 at 7%, 12 months, 30% slab, 6% inflation
    dep1, _ = build_deposit_schedule(10000.0, 0, 12, 0)
    scenarios["fd_10k_7pct_1yr"] = run_bank_model(dep1, 7.0, 3, 0.30, False, 6.0)

    # Scenario 2: FD ₹10,000 at 7%, 3 months
    dep2, _ = build_deposit_schedule(10000.0, 0, 3, 0)
    scenarios["fd_10k_7pct_3mo"] = run_bank_model(dep2, 7.0, 3, 0.30, False, 6.0)

    # Scenario 3: FD ₹1,00,000 at 7%, 12 months, 30% slab
    dep3, _ = build_deposit_schedule(100000.0, 0, 12, 0)
    scenarios["fd_100k_7pct_1yr_30slab"] = run_bank_model(dep3, 7.0, 3, 0.30, False, 6.0)

    # Scenario 4: Lumpsum ₹1,00,000 at 12%, 10 years (120 months), 0% expense ratio for benchmark
    dep4, _ = build_deposit_schedule(100000.0, 0, 120, 0)
    scenarios["lumpsum_100k_12pct_10yr"] = run_equity_model(dep4, 12.0, 0.0, 6.0)

    # Scenario 5: Lumpsum ₹10,00,000 at 12%, 5 years (60 months), 0% expense ratio
    dep5, _ = build_deposit_schedule(1000000.0, 0, 60, 0)
    scenarios["lumpsum_10lakh_12pct_5yr"] = run_equity_model(dep5, 12.0, 0.0, 6.0)

    # Scenario 6: SIP ₹10,000/mo, 10 years, 12%, 0% expense ratio
    dep6, _ = build_deposit_schedule(0, 10000.0, 120, 0)
    scenarios["sip_10k_10yr_no_stepup"] = run_equity_model(dep6, 12.0, 0.0, 6.0)

    # Scenario 7: RD ₹5,000/mo, 6.8%, 12 months, 30% slab
    dep7, _ = build_deposit_schedule(0, 5000.0, 12, 0)
    scenarios["rd_5k_6_8pct_1yr"] = run_bank_model(dep7, 6.8, 3, 0.30, False, 6.0)

    # Scenario 8: PPF ₹2,00,000 lumpsum + ₹10,000/mo, 10 years, 7.1%, cap ₹1.5L
    dep8, rej8 = build_deposit_schedule(200000.0, 10000.0, 120, 0, 150000.0)
    ppf_res = run_bank_model(dep8, 7.1, 12, 0.0, True, 6.0)
    ppf_res["rejectedDeposits"] = rej8
    scenarios["ppf_capped_10yr"] = ppf_res

    # Scenario 9: SIP ₹10,000/mo with 10% annual step-up, 10 years, Direct 0.5% expense ratio
    dep9, _ = build_deposit_schedule(0, 10000.0, 120, 10.0)
    scenarios["sip_10k_10yr_stepup10"] = run_equity_model(dep9, 12.0, 0.5, 6.0)

    # Scenario 10: SIP ₹10,000/mo with 10% annual step-up, 10 years, Regular 1.5% expense ratio
    scenarios["sip_10k_10yr_stepup10_regular"] = run_equity_model(dep9, 12.0, 1.5, 6.0)

    # Scenario 11: PPF ₹2,00,000 lumpsum + ₹10,000/mo, 10 years, 10% step-up, 7.1%, cap ₹1.5L
    dep11, rej11 = build_deposit_schedule(200000.0, 10000.0, 120, 10.0, 150000.0)
    ppf_stepup_res = run_bank_model(dep11, 7.1, 12, 0.0, True, 6.0)
    ppf_stepup_res["rejectedDeposits"] = rej11
    scenarios["ppf_capped_10yr_stepup10"] = ppf_stepup_res

    out_dir = Path(__file__).resolve().parent.parent / "test"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / "golden.json"

    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(scenarios, f, indent=2)

    print(f"Generated {len(scenarios)} golden benchmark scenarios into {out_file}")


if __name__ == "__main__":
    main()
