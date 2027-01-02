// Sample items. The phone numbers are made up.
function item(id, title, category, place, foundOn, finderPhone, claimedBy = null, claimedOn = null) {
  return { id, title, category, place, foundOn, finderPhone, status: claimedBy ? 'claimed' : 'open', claimedBy, claimedOn };
}

module.exports = [
  item(1, 'Green backpack', 'Bags', 'Shelf A', '2026-03-02', '555 0142'),
  item(2, 'Calculator', 'Electronics', 'Drawer 1', '2026-03-02', '555 0108'),
  item(3, 'Black umbrella', 'Umbrellas', 'Shelf B', '2026-03-04', '555 0117'),
  item(4, 'Bike key on a red ring', 'Keys', 'Drawer 2', '2026-03-05', '555 0163', 'Noor', '2026-03-06'),
  item(5, 'Canvas tote', 'bags', 'Shelf A', '2026-03-05', '555 0142'),
  item(6, 'Phone charger', 'electronics', 'Drawer 1', '2026-03-07', '555 0150'),
  item(7, 'Blue water bottle', 'Bottles', 'Shelf C', '2026-03-08', '555 0129', 'Tomas', '2026-03-09'),
  item(8, 'Laptop sleeve', 'BAGS', 'Shelf A', '2026-03-09', '555 0171', 'Ines', '2026-03-09'),
];
