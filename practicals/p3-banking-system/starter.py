# P3: Banking system. Your solution (Python). See README.md.
# Run the tests: python practicals/p3-banking-system/test.py [maxLevel]


class Bank:
    def __init__(self):
        pass  # your state here

    # Level 1
    def create_account(self, timestamp, account_id): raise NotImplementedError
    def deposit(self, timestamp, account_id, amount): raise NotImplementedError
    def transfer(self, timestamp, source_id, target_id, amount): raise NotImplementedError

    # Level 2
    def top_spenders(self, timestamp, n): raise NotImplementedError

    # Level 3
    def schedule_payment(self, timestamp, account_id, amount, delay): raise NotImplementedError
    def cancel_payment(self, timestamp, account_id, payment_id): raise NotImplementedError

    # Level 4
    def merge_accounts(self, timestamp, account_id_1, account_id_2): raise NotImplementedError
    def get_balance(self, timestamp, account_id, time_at): raise NotImplementedError
