def hold(id, placed, until, branch='North', book='River Maps'):
    return {'id': id, 'member': f'Member {id}', 'book': book, 'branch': branch, 'placed': placed, 'until': until}


def back(day, branch='North', book='River Maps'):
    return {'day': day, 'book': book, 'branch': branch}


def id_of(found):
    return found['id'] if found else found
