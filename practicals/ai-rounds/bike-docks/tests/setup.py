HOUR = 3600
DAY = 24 * HOUR


def ride(start, seconds, bike='classic', rider='Lena', from_='Canal', to='Park'):
    return {'id': start, 'rider': rider, 'bike': bike, 'from': from_, 'to': to, 'start': start, 'end': start + seconds}
