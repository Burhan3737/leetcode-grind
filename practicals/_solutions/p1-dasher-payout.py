# REFERENCE SOLUTION for P1 (Python). Don't read until you've finished (or given up on) all 4 levels.
# Same design as the JS reference: group by delivery id first, keep the earliest time per event
# type, and price minutes with interval overlap.
BASE = 30
PEAK = 45
PEAK_WINDOWS = [(11 * 60, 14 * 60), (17 * 60, 20 * 60)]  # [start, end)


def to_min(t):
    parts = t.split(":")
    h = int(parts[0])
    m = int(parts[1])
    return h * 60 + m


def price_interval(start, end):
    peak = 0
    for peak_window in PEAK_WINDOWS:
        ps = peak_window[0]
        pe = peak_window[1]
        peak += max(0, min(end, pe) - max(start, ps))
    return peak * PEAK + (end - start - peak) * BASE


def group_deliveries(events):
    by_id = {}
    for e in events:
        delivery_id = e["id"]
        event_type = e["type"]
        if delivery_id not in by_id:
            by_id[delivery_id] = {"dasher": e["dasher"]}
        d = by_id[delivery_id]
        t = to_min(e["time"])
        if event_type not in d or t < d[event_type]:
            d[event_type] = t
    return by_id


def price_delivery(d):
    acc = d.get("ACCEPTED")
    dl = d.get("DELIVERED")
    can = d.get("CANCELLED")
    if acc is None or dl is None or dl < acc:
        return 0
    if can is not None and can <= dl:
        return 0
    return price_interval(acc, dl)


def payout(events):
    total = 0
    deliveries = group_deliveries(events)
    for d in deliveries.values():
        total += price_delivery(d)
    return total


def leaderboard(events, k):
    earnings = {}
    deliveries = group_deliveries(events)
    for d in deliveries.values():
        earnings[d["dasher"]] = earnings.get(d["dasher"], 0) + price_delivery(d)
    rows = []
    for dasher in earnings:
        rows.append((dasher, earnings[dasher]))
    # highest earnings first; ties broken by name A-Z
    rows.sort(key=lambda row: (-row[1], row[0]))
    return rows[:k]
