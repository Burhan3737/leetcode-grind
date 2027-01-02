// Self-paced, frequency-ranked Big Tech LeetCode problem catalog.
// Replaces the rigid 14-day schedule with:
//   - Two priority tiers: 'must' (Essential Core) and 'good' (High-Value Practice)
//   - Strict Big Tech frequency/importance ordering (freq 1..100) within every pattern, NOT by difficulty
//   - Deterministic pattern-interleaved Blind order so consecutive problems never spoil the pattern
//   - 100% preservation of all problems in tracker.csv and COMPANY_INTEL.md company packs.

const CATEGORIES = [
  { id: 'hashing', num: 1, title: 'Hashing & Frequency Map', patternsHeading: '1. Hashing / frequency map' },
  { id: 'two-pointers', num: 2, title: 'Two Pointers', patternsHeading: '2. Two pointers' },
  { id: 'sliding-window', num: 3, title: 'Sliding Window', patternsHeading: '3. Sliding window' },
  { id: 'prefix-sum', num: 4, title: 'Prefix Sum + Hashmap', patternsHeading: '4. Prefix sum + hashmap' },
  { id: 'stack', num: 5, title: 'Stack & Monotonic Stack', patternsHeading: '5. Stack / monotonic stack' },
  { id: 'binary-search', num: 6, title: 'Binary Search', patternsHeading: '6. Binary search' },
  { id: 'linked-list', num: 7, title: 'Linked List', patternsHeading: '7. Linked list' },
  { id: 'tree-dfs', num: 8, title: 'Tree DFS (Recursion)', patternsHeading: '8. Tree DFS (recursion)' },
  { id: 'tree-bfs', num: 9, title: 'Tree BFS (Level Order)', patternsHeading: '9. Tree BFS (level order)' },
  { id: 'bst', num: 10, title: 'Binary Search Tree (BST)', patternsHeading: '10. BST' },
  { id: 'heap', num: 11, title: 'Heap & Top-K', patternsHeading: '11. Heap / Top-K' },
  { id: 'intervals', num: 12, title: 'Intervals', patternsHeading: '12. Intervals' },
  { id: 'graph-grid', num: 13, title: 'Graphs: BFS & DFS', patternsHeading: '13. Graphs: BFS / DFS (grids and adjacency lists)' },
  { id: 'topo-sort', num: 14, title: 'Topological Sort', patternsHeading: '14. Topological sort' },
  { id: 'union-find', num: 15, title: 'Union-Find', patternsHeading: '15. Union-find' },
  { id: 'dijkstra', num: 16, title: 'Shortest Path (Dijkstra)', patternsHeading: '16. Dijkstra' },
  { id: 'design', num: 17, title: 'Design & OOP', patternsHeading: '17. Design / OOP (build, then extend)' },
  { id: 'simulation', num: 18, title: 'Matrix & Command Simulation', patternsHeading: '18. Matrix simulation' },
  { id: 'dp-1d', num: 19, title: 'Dynamic Programming (1-D)', patternsHeading: '19. Dynamic programming (1-D first)' },
  { id: 'dp-2d', num: 25, title: 'Dynamic Programming (2-D)', patternsHeading: '25. Dynamic programming (2-D: grids and strings)' },
  { id: 'backtracking', num: 20, title: 'Backtracking', patternsHeading: '20. Backtracking' },
  { id: 'trie', num: 21, title: 'Trie (Prefix Tree)', patternsHeading: '21. Trie (prefix tree)' },
  { id: 'greedy', num: 22, title: 'Greedy', patternsHeading: '22. Greedy (sort, then take the best option each step)' },
  { id: 'line-sweep', num: 23, title: 'Line Sweep & Difference Array', patternsHeading: '23. Line sweep / difference array' },
  { id: 'bits', num: 24, title: 'Bit Manipulation', patternsHeading: '24. Bit tricks (XOR and n & (n - 1))' },
];

const COMPANIES = [
  'Google', 'Amazon', 'Meta', 'Microsoft', 'Uber', 'Lyft', 'DoorDash', 'Shopify', 'Stripe', 'Databricks', 'Instacart', 'Intuit', 'NVIDIA', 'Pinterest',
];

// Helper to keep entries concise and consistent
const p = (lc, title, slug, diff, pattern, tier, freq, companies, note = '') => ({
  lc: String(lc), title, slug, diff, pattern, tier, freq, companies, note,
});

// Ordered within each pattern strictly by Big Tech frequency/importance (freq descending), regardless of E/M/H.
const PROBLEMS = [
  // ==================== 1. Hashing & Frequency Map ====================
  p(1, 'Two Sum', 'two-sum', 'E', 'hashing', 'must', 100, ['Amazon', 'Google', 'Meta', 'Microsoft', 'DoorDash', 'Uber'], 'Universal Big Tech opener; O(n) single-pass lookup'),
  p(49, 'Group Anagrams', 'group-anagrams', 'M', 'hashing', 'must', 92, ['Amazon', 'Google', 'Meta', 'Microsoft', 'Uber'], 'Canonical key grouping; top-5 Amazon problem'),
  p(128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'M', 'hashing', 'must', 88, ['Google', 'Amazon', 'Meta', 'Microsoft', 'Uber'], 'O(n) sequence start detection without sorting'),
  p(347, 'Top K Frequent Elements', 'top-k-frequent-elements', 'M', 'hashing', 'must', 86, ['Meta', 'Amazon', 'Google', 'Uber', 'Microsoft'], 'O(n) bucket approach or O(n log k) selection'),
  p(242, 'Valid Anagram', 'valid-anagram', 'E', 'hashing', 'must', 76, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'Frequency counting warm-up; follow-up: Unicode'),
  p(217, 'Contains Duplicate', 'contains-duplicate', 'E', 'hashing', 'must', 74, ['Amazon', 'Google', 'Microsoft'], 'Set membership warm-up'),
  p(36, 'Valid Sudoku', 'valid-sudoku', 'M', 'hashing', 'good', 70, ['Amazon', 'Uber', 'Google', 'Microsoft'], 'Validate rows, columns and boxes with sets in one pass'),
  p(41, 'First Missing Positive', 'first-missing-positive', 'H', 'hashing', 'good', 68, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'O(1) space in-place index placement; Codility classic'),
  p(383, 'Ransom Note', 'ransom-note', 'E', 'hashing', 'good', 58, ['Amazon', 'Microsoft'], 'Character budget check; clean OA warm-up'),
  p(205, 'Isomorphic Strings', 'isomorphic-strings', 'E', 'hashing', 'good', 56, ['Amazon', 'Google', 'Microsoft'], 'Bijection check in both directions'),
  p(706, 'Design HashMap', 'design-hashmap', 'E', 'hashing', 'good', 62, ['Microsoft', 'Amazon', 'Google'], 'Know buckets, collisions, load factor, resizing'),

  // ==================== 2. Two Pointers ====================
  p(15, '3Sum', '3sum', 'M', 'two-pointers', 'must', 93, ['Meta', 'Amazon', 'Google', 'Microsoft', 'Uber'], 'Duplicate skipping is the whole interview test'),
  p(11, 'Container With Most Water', 'container-with-most-water', 'M', 'two-pointers', 'must', 90, ['Amazon', 'Google', 'Meta', 'Microsoft'], 'Greedy inward shrink from the shorter wall'),
  p(5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'M', 'two-pointers', 'must', 88, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'In all four Big Tech top-30 lists; expand from center'),
  p(125, 'Valid Palindrome', 'valid-palindrome', 'E', 'two-pointers', 'must', 84, ['Meta', 'Microsoft', 'Amazon', 'Google'], 'Meta screen staple; clean O(1) space'),
  p(88, 'Merge Sorted Array', 'merge-sorted-array', 'E', 'two-pointers', 'must', 91, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Meta top-5; merge backwards from the end in O(1) space'),
  p(31, 'Next Permutation', 'next-permutation', 'M', 'two-pointers', 'must', 86, ['Meta', 'Google', 'Amazon', 'Microsoft'], 'Find rightmost pivot, swap with next larger, reverse suffix'),
  p(75, 'Sort Colors', 'sort-colors', 'M', 'two-pointers', 'must', 83, ['Meta', 'Amazon', 'Microsoft', 'Google'], 'Dutch National Flag 3-way in-place partition'),
  p(680, 'Valid Palindrome II', 'valid-palindrome-ii', 'E', 'two-pointers', 'must', 82, ['Meta', 'Amazon', 'Google'], 'One allowed deletion; top Meta phone screen question'),
  p(167, 'Two Sum II - Input Array Is Sorted', 'two-sum-ii-input-array-is-sorted', 'M', 'two-pointers', 'must', 77, ['Amazon', 'Google', 'Meta', 'Microsoft'], 'Foundation for k-Sum family'),
  p(26, 'Remove Duplicates from Sorted Array', 'remove-duplicates-from-sorted-array', 'E', 'two-pointers', 'must', 75, ['Google', 'Microsoft', 'Meta', 'NVIDIA'], 'In-place read/write pointers; reported in 2026 OAs'),
  p(443, 'String Compression', 'string-compression', 'M', 'two-pointers', 'good', 71, ['Microsoft', 'Amazon', 'Meta', 'Uber'], 'In-place run-length encoding; OA favourite'),
  p(283, 'Move Zeroes', 'move-zeroes', 'E', 'two-pointers', 'good', 69, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'Writer and reader pointers; swap non-zeros forward'),
  p(977, 'Squares of a Sorted Array', 'squares-of-a-sorted-array', 'E', 'two-pointers', 'good', 66, ['Uber', 'Instacart', 'Google', 'Meta'], 'Reported in 2026 OAs; fill result from largest end'),
  p(151, 'Reverse Words in a String', 'reverse-words-in-a-string', 'M', 'two-pointers', 'good', 62, ['Microsoft', 'Amazon', 'Meta'], 'Clean whitespace handling; Microsoft classic'),
  p(647, 'Palindromic Substrings', 'palindromic-substrings', 'M', 'two-pointers', 'good', 60, ['Intuit'], 'Count every successful expand-from-center step'),

  // ==================== 3. Sliding Window ====================
  p(3, 'Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters', 'M', 'sliding-window', 'must', 97, ['Amazon', 'Google', 'Meta', 'Microsoft', 'Uber', 'DoorDash'], 'Top-3 Big Tech problem across every company'),
  p(76, 'Minimum Window Substring', 'minimum-window-substring', 'H', 'sliding-window', 'must', 91, ['Meta', 'Lyft', 'Google', 'Amazon', 'Uber', 'Microsoft'], 'The boss of variable-window problems; top Lyft/Meta pick'),
  p(424, 'Longest Repeating Character Replacement', 'longest-repeating-character-replacement', 'M', 'sliding-window', 'must', 82, ['Google', 'Amazon', 'Meta', 'Uber'], 'Track max frequency inside valid window'),
  p(567, 'Permutation in String', 'permutation-in-string', 'M', 'sliding-window', 'must', 76, ['Microsoft', 'Amazon', 'Google', 'Meta'], 'Fixed-size character frequency window'),
  p(209, 'Minimum Size Subarray Sum', 'minimum-size-subarray-sum', 'M', 'sliding-window', 'must', 74, ['Amazon', 'Meta', 'Microsoft', 'Google'], 'Shrink-while-valid template for positive numbers'),
  p(1004, 'Max Consecutive Ones III', 'max-consecutive-ones-iii', 'M', 'sliding-window', 'good', 72, ['Meta', 'Google', 'Amazon', 'Uber'], 'Meta favourite: at most k flips'),
  p(3413, 'Maximum Coins From K Consecutive Bags', 'maximum-coins-from-k-consecutive-bags', 'M', 'sliding-window', 'good', 78, ['Amazon'], 'Amazon #2 OA problem (2026); intervals + sliding window'),
  p(438, 'Find All Anagrams in a String', 'find-all-anagrams-in-a-string', 'M', 'sliding-window', 'good', 70, ['Databricks', 'Microsoft'], 'Fixed window like 567; record every match'),

  // ==================== 4. Prefix Sum + Hashmap ====================
  p(560, 'Subarray Sum Equals K', 'subarray-sum-equals-k', 'M', 'prefix-sum', 'must', 94, ['Meta', 'Amazon', 'Google', 'Microsoft', 'Uber'], 'Top-5 Meta question; works with negative numbers'),
  p(238, 'Product of Array Except Self', 'product-of-array-except-self', 'M', 'prefix-sum', 'must', 92, ['Amazon', 'Meta', 'Microsoft', 'Google', 'Uber', 'Lyft'], 'O(1) extra space prefix * suffix pass without division'),
  p(42, 'Trapping Rain Water', 'trapping-rain-water', 'H', 'prefix-sum', 'must', 95, ['Amazon', 'Google', 'Meta', 'Microsoft', 'NVIDIA', 'Intuit'], 'Amazon #4 problem; prefix/suffix max or O(1) two pointers'),
  p(528, 'Random Pick with Weight', 'random-pick-with-weight', 'M', 'prefix-sum', 'must', 85, ['Meta', 'Google', 'Uber', 'Amazon'], 'Top-10 Meta & Google question; cumulative sums + binary search'),
  p(525, 'Contiguous Array', 'contiguous-array', 'M', 'prefix-sum', 'good', 68, ['Meta', 'Amazon', 'Google'], 'Map 0 -> -1 and track earliest prefix sum'),
  p(974, 'Subarray Sums Divisible by K', 'subarray-sums-divisible-by-k', 'M', 'prefix-sum', 'good', 64, ['Amazon', 'Meta', 'Google'], 'Modulo normalization for negative remainders'),
  p(303, 'Range Sum Query - Immutable', 'range-sum-query-immutable', 'E', 'prefix-sum', 'good', 55, ['Meta', 'Amazon'], 'Clean 1-D prefix sum warm-up'),

  // ==================== 5. Stack & Monotonic Stack ====================
  p(20, 'Valid Parentheses', 'valid-parentheses', 'E', 'stack', 'must', 94, ['Amazon', 'Meta', 'Google', 'Microsoft', 'Uber'], 'Essential delimiter matching warm-up'),
  p(1249, 'Minimum Remove to Make Valid Parentheses', 'minimum-remove-to-make-valid-parentheses', 'M', 'stack', 'must', 90, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'One of Meta\'s #1 most asked phone screen questions'),
  p(227, 'Basic Calculator II', 'basic-calculator-ii', 'M', 'stack', 'must', 89, ['Meta', 'Google', 'Microsoft', 'DoorDash'], 'Top-5 Meta question; evaluate * and / immediately, defer + and -'),
  p(739, 'Daily Temperatures', 'daily-temperatures', 'M', 'stack', 'must', 84, ['Amazon', 'Meta', 'Google', 'Microsoft', 'Uber'], 'Canonical next-greater-element template'),
  p(155, 'Min Stack', 'min-stack', 'M', 'stack', 'must', 83, ['Amazon', 'Microsoft', 'Google', 'Meta'], 'O(1) auxiliary tracking per state'),
  p(394, 'Decode String', 'decode-string', 'M', 'stack', 'must', 82, ['Google', 'Amazon', 'Meta', 'Uber', 'Microsoft'], 'Nested multiplier + string builder state'),
  p(239, 'Sliding Window Maximum', 'sliding-window-maximum', 'H', 'stack', 'must', 81, ['Amazon', 'Microsoft', 'Google', 'NVIDIA', 'Uber'], 'Monotonic decreasing deque classic'),
  p(735, 'Asteroid Collision', 'asteroid-collision', 'M', 'stack', 'good', 73, ['Amazon', 'DoorDash', 'Uber', 'Meta'], 'Direction-based collision simulation'),
  p(84, 'Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'H', 'stack', 'good', 79, ['Google', 'Amazon', 'Meta', 'Microsoft'], 'Canonical monotonic increasing stack for left/right bounds'),
  p(1438, 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit', 'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit', 'M', 'stack', 'good', 72, ['Uber', 'Google', 'Amazon'], 'Reported Uber 2026; two monotonic deques (min & max)'),
  p(150, 'Evaluate Reverse Polish Notation', 'evaluate-reverse-polish-notation', 'M', 'stack', 'good', 68, ['Amazon', 'Google', 'Microsoft'], 'Postfix expression evaluator; watch truncation toward zero'),
  p(496, 'Next Greater Element I', 'next-greater-element-i', 'E', 'stack', 'good', 60, ['Amazon', 'Microsoft'], 'Clean monotonic stack warm-up'),

  // ==================== 6. Binary Search ====================
  p(33, 'Search in Rotated Sorted Array', 'search-in-rotated-sorted-array', 'M', 'binary-search', 'must', 91, ['Microsoft', 'Amazon', 'Meta', 'Google', 'Uber'], 'Identify which half is sorted at every step'),
  p(875, 'Koko Eating Bananas', 'koko-eating-bananas', 'M', 'binary-search', 'must', 86, ['Google', 'Amazon', 'Meta', 'DoorDash', 'Uber'], 'Canonical binary search on the answer space'),
  p(162, 'Find Peak Element', 'find-peak-element', 'M', 'binary-search', 'must', 85, ['Meta', 'Google', 'Amazon', 'Microsoft'], 'Top Meta question; move toward the rising slope'),
  p(34, 'Find First and Last Position of Element in Sorted Array', 'find-first-and-last-position-of-element-in-sorted-array', 'M', 'binary-search', 'must', 84, ['Meta', 'Google', 'Amazon', 'Microsoft'], 'Two binary searches for lower and upper bounds'),
  p(153, 'Find Minimum in Rotated Sorted Array', 'find-minimum-in-rotated-sorted-array', 'M', 'binary-search', 'must', 80, ['Amazon', 'Microsoft', 'Meta', 'Google'], 'Compare mid with right boundary'),
  p(704, 'Binary Search', 'binary-search', 'E', 'binary-search', 'must', 75, ['Google', 'Amazon', 'Microsoft'], 'Bug-free template warm-up'),
  p(410, 'Split Array Largest Sum', 'split-array-largest-sum', 'H', 'binary-search', 'good', 80, ['Google', 'Amazon', 'Meta'], 'Google classic: binary search on the minimized max subarray sum'),
  p(1011, 'Capacity To Ship Packages Within D Days', 'capacity-to-ship-packages-within-d-days', 'M', 'binary-search', 'good', 74, ['Amazon', 'Meta', 'Google', 'Uber'], 'Feasibility check over monotonic capacity'),

  // ==================== 7. Linked List ====================
  p(206, 'Reverse Linked List', 'reverse-linked-list', 'E', 'linked-list', 'must', 91, ['Microsoft', 'Amazon', 'Meta', 'Google', 'DoorDash'], 'Know iterative AND recursive cold'),
  p(2, 'Add Two Numbers', 'add-two-numbers', 'M', 'linked-list', 'must', 90, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'Dummy head + carry loop; Big-4 staple'),
  p(21, 'Merge Two Sorted Lists', 'merge-two-sorted-lists', 'E', 'linked-list', 'must', 87, ['Amazon', 'Microsoft', 'Meta', 'Google'], 'Dummy node splice foundation'),
  p(141, 'Linked List Cycle', 'linked-list-cycle', 'E', 'linked-list', 'must', 84, ['Amazon', 'Microsoft', 'Google', 'Meta'], 'Floyd fast/slow pointers'),
  p(19, 'Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'M', 'linked-list', 'must', 82, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Fixed-gap two pointers with dummy head'),
  p(138, 'Copy List with Random Pointer', 'copy-list-with-random-pointer', 'M', 'linked-list', 'must', 81, ['Amazon', 'Meta', 'Microsoft', 'Google'], 'Old-to-new node map or interleaved O(1) space'),
  p(234, 'Palindrome Linked List', 'palindrome-linked-list', 'E', 'linked-list', 'good', 74, ['NVIDIA', 'Amazon', 'Microsoft', 'Meta'], 'Find middle + reverse second half in O(1) space'),
  p(143, 'Reorder List', 'reorder-list', 'M', 'linked-list', 'good', 72, ['Meta', 'Amazon', 'Microsoft'], 'Combines middle, reverse, and merge'),
  p(25, 'Reverse Nodes in k-Group', 'reverse-nodes-in-k-group', 'H', 'linked-list', 'good', 70, ['Microsoft', 'Amazon', 'Google', 'Meta'], 'Pointer surgery mastery; Microsoft/Amazon favourite'),

  // ==================== 8. Tree DFS (Recursion) ====================
  p(236, 'Lowest Common Ancestor of a Binary Tree', 'lowest-common-ancestor-of-a-binary-tree', 'M', 'tree-dfs', 'must', 93, ['Meta', 'Databricks', 'Amazon', 'Google', 'Microsoft'], 'Top Meta & Databricks question; post-order bubbling'),
  p(543, 'Diameter of Binary Tree', 'diameter-of-binary-tree', 'E', 'tree-dfs', 'must', 89, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Return height while updating global best'),
  p(124, 'Binary Tree Maximum Path Sum', 'binary-tree-maximum-path-sum', 'H', 'tree-dfs', 'must', 86, ['Meta', 'Amazon', 'Google', 'DoorDash', 'Microsoft'], 'Harder cousin of Diameter; clamp negative branches to 0'),
  p(104, 'Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree', 'E', 'tree-dfs', 'must', 82, ['Amazon', 'Google', 'Microsoft'], 'Base recursion warm-up'),
  p(226, 'Invert Binary Tree', 'invert-binary-tree', 'E', 'tree-dfs', 'must', 80, ['Google', 'Amazon', 'Meta'], 'Swap subtrees cleanly'),
  p(105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'M', 'tree-dfs', 'must', 79, ['Amazon', 'Microsoft', 'Google', 'Meta'], 'Hashmap of inorder indices for O(n) rebuild'),
  p(110, 'Balanced Binary Tree', 'balanced-binary-tree', 'E', 'tree-dfs', 'good', 72, ['Amazon', 'Google', 'Meta'], 'Bottom-up O(n) sentinel -1 return'),
  p(100, 'Same Tree', 'same-tree', 'E', 'tree-dfs', 'good', 70, ['Amazon', 'Google', 'Meta'], 'Simultaneous structural traversal'),
  p(112, 'Path Sum', 'path-sum', 'E', 'tree-dfs', 'good', 68, ['Amazon', 'Microsoft'], 'Root-to-leaf check (watch leaf definition)'),
  p(572, 'Subtree of Another Tree', 'subtree-of-another-tree', 'E', 'tree-dfs', 'good', 66, ['Amazon', 'Meta', 'Microsoft'], 'Tree matching or serialization'),
  p(297, 'Serialize and Deserialize Binary Tree', 'serialize-and-deserialize-binary-tree', 'H', 'tree-dfs', 'must', 84, ['Meta', 'Amazon', 'Google', 'Microsoft', 'Uber'], 'Cross-FAANG staple; preorder with null markers or level-order codec'),
  p(113, 'Path Sum II', 'path-sum-ii', 'M', 'tree-dfs', 'good', 62, ['Amazon', 'Google'], 'DFS path accumulation + backtrack'),

  // ==================== 9. Tree BFS (Level Order) ====================
  p(102, 'Binary Tree Level Order Traversal', 'binary-tree-level-order-traversal', 'M', 'tree-bfs', 'must', 89, ['Amazon', 'Meta', 'Microsoft', 'Google', 'Uber'], 'Freeze queue length per level'),
  p(199, 'Binary Tree Right Side View', 'binary-tree-right-side-view', 'M', 'tree-bfs', 'must', 87, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Top Meta tree question; last node per level'),
  p(863, 'All Nodes Distance K in Binary Tree', 'all-nodes-distance-k-in-binary-tree', 'M', 'tree-bfs', 'good', 79, ['Meta', 'Amazon', 'Google', 'Uber'], 'Record parent pointers via DFS, then BFS outward K steps'),
  p(103, 'Binary Tree Zigzag Level Order Traversal', 'binary-tree-zigzag-level-order-traversal', 'M', 'tree-bfs', 'good', 72, ['Amazon', 'Microsoft', 'Meta'], 'Alternate insertion direction per level'),
  p(637, 'Average of Levels in Binary Tree', 'average-of-levels-in-binary-tree', 'E', 'tree-bfs', 'good', 58, ['Meta', 'Amazon'], 'Clean level aggregation warm-up'),

  // ==================== 10. Binary Search Tree (BST) ====================
  p(98, 'Validate Binary Search Tree', 'validate-binary-search-tree', 'M', 'bst', 'must', 88, ['Amazon', 'Meta', 'Microsoft', 'Google', 'Uber'], 'Pass (low, high) bounds down recursion'),
  p(230, 'Kth Smallest Element in a BST', 'kth-smallest-element-in-a-bst', 'M', 'bst', 'must', 84, ['Amazon', 'Google', 'Meta', 'Uber'], 'In-order traversal yields sorted sequence'),
  p(235, 'Lowest Common Ancestor of a Binary Search Tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'M', 'bst', 'must', 82, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'O(h) split-point walk using BST ordering'),
  p(938, 'Range Sum of BST', 'range-sum-of-bst', 'E', 'bst', 'good', 76, ['Meta', 'Google', 'Amazon'], 'Prune branches outside [low, high]; Meta staple'),
  p(108, 'Convert Sorted Array to Binary Search Tree', 'convert-sorted-array-to-binary-search-tree', 'E', 'bst', 'good', 62, ['Amazon', 'Google'], 'Pick midpoint recursively'),

  // ==================== 11. Heap & Top-K ====================
  p(215, 'Kth Largest Element in an Array', 'kth-largest-element-in-an-array', 'M', 'heap', 'must', 93, ['Meta', 'Amazon', 'Google', 'Microsoft', 'Uber'], 'Top-5 Meta question; min-heap of size k or Quickselect'),
  p(973, 'K Closest Points to Origin', 'k-closest-points-to-origin', 'M', 'heap', 'must', 90, ['Meta', 'Amazon', 'DoorDash', 'Uber', 'Google'], 'DoorDash "K nearest restaurants" (2026) & Meta top-15'),
  p(23, 'Merge k Sorted Lists', 'merge-k-sorted-lists', 'H', 'heap', 'must', 89, ['Amazon', 'Meta', 'Google', 'Microsoft', 'Uber'], 'Min-heap of k list heads -> O(N log k)'),
  p(295, 'Find Median from Data Stream', 'find-median-from-data-stream', 'H', 'heap', 'must', 85, ['Amazon', 'Google', 'Microsoft', 'Meta', 'Lyft'], 'Balanced max-heap (lower) + min-heap (upper)'),
  p(692, 'Top K Frequent Words', 'top-k-frequent-words', 'M', 'heap', 'must', 79, ['Amazon', 'Uber', 'Google', 'DoorDash'], 'Custom tie-break comparator (freq desc, word asc)'),
  p(621, 'Task Scheduler', 'task-scheduler', 'M', 'heap', 'good', 78, ['Meta', 'Amazon', 'Google', 'Uber'], 'Max-heap + cooldown queue or idle-slot math'),
  p(1834, 'Single-Threaded CPU', 'single-threaded-cpu', 'M', 'heap', 'good', 73, ['DoorDash', 'Google', 'Amazon'], 'Event-time scheduling with min-heap'),
  p(1046, 'Last Stone Weight', 'last-stone-weight', 'E', 'heap', 'good', 64, ['Amazon', 'Google'], 'Quick max-heap implementation drill'),

  // ==================== 12. Intervals ====================
  p(56, 'Merge Intervals', 'merge-intervals', 'M', 'intervals', 'must', 96, ['Meta', 'Amazon', 'Google', 'Uber', 'Microsoft', 'DoorDash'], 'Top-5 Big Tech question everywhere; sort by start'),
  p(57, 'Insert Interval', 'insert-interval', 'M', 'intervals', 'must', 84, ['Google', 'Amazon', 'Meta', 'Microsoft'], 'Three-phase linear scan: before, overlap, after'),
  p(435, 'Non-overlapping Intervals', 'non-overlapping-intervals', 'M', 'intervals', 'must', 80, ['Amazon', 'Google', 'Meta', 'Microsoft'], 'Sort by end time to maximize kept intervals'),
  p(986, 'Interval List Intersections', 'interval-list-intersections', 'M', 'intervals', 'good', 77, ['Meta', 'Google', 'Uber'], 'Two-pointer overlap scan: advance whichever interval ends first'),

  // ==================== 13. Graphs: BFS & DFS ====================
  p(200, 'Number of Islands', 'number-of-islands', 'M', 'graph-grid', 'must', 96, ['Amazon', 'Google', 'Meta', 'Microsoft', 'Uber', 'DoorDash'], '#1 graph question across Big Tech; know BFS and DFS'),
  p(994, 'Rotting Oranges', 'rotting-oranges', 'M', 'graph-grid', 'must', 90, ['Amazon', 'Lyft', 'Google', 'Microsoft', 'Uber'], 'Canonical multi-source BFS; top Amazon & Lyft pick'),
  p(133, 'Clone Graph', 'clone-graph', 'M', 'graph-grid', 'must', 86, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Visited map from original -> clone handles cycles'),
  p(1091, 'Shortest Path in Binary Matrix', 'shortest-path-in-binary-matrix', 'M', 'graph-grid', 'must', 85, ['Meta', 'Uber', 'Amazon', 'Google'], '8-directional unweighted shortest path'),
  p(827, 'Making A Large Island', 'making-a-large-island', 'H', 'graph-grid', 'must', 84, ['Meta', 'Uber', 'DoorDash', 'Google'], 'Label component IDs + sizes, then test flipping each 0'),
  p(695, 'Max Area of Island', 'max-area-of-island', 'M', 'graph-grid', 'must', 81, ['Amazon', 'DoorDash', 'Meta', 'Google'], 'Component size aggregation on grid'),
  p(127, 'Word Ladder', 'word-ladder', 'H', 'graph-grid', 'good', 80, ['Amazon', 'Google', 'Meta', 'Microsoft', 'Uber'], 'Shortest transformation path via wildcard/char-swap BFS'),
  p(399, 'Evaluate Division', 'evaluate-division', 'M', 'graph-grid', 'good', 78, ['Google', 'Uber', 'Amazon', 'Meta'], 'Weighted directed graph ratio traversal; Google classic'),
  p(417, 'Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow', 'M', 'graph-grid', 'good', 75, ['Google', 'Amazon', 'Meta'], 'Reverse flow from both ocean borders'),
  p(130, 'Surrounded Regions', 'surrounded-regions', 'M', 'graph-grid', 'good', 68, ['Google', 'Amazon', 'Uber'], 'Flood-fill safe regions starting from border cells'),
  // Grid traversal reps: no company tags, picked for the skill they drill
  p(733, 'Flood Fill', 'flood-fill', 'E', 'graph-grid', 'good', 66, [], 'The base grid DFS / BFS template'),
  p(463, 'Island Perimeter', 'island-perimeter', 'E', 'graph-grid', 'good', 64, [], 'Count edges that touch water or the border'),
  p(1020, 'Number of Enclaves', 'number-of-enclaves', 'M', 'graph-grid', 'good', 62, [], 'Flood from the border first, count what is left'),
  p(542, '01 Matrix', '01-matrix', 'M', 'graph-grid', 'good', 60, [], 'Multi-source BFS from every 0'),
  p(1254, 'Number of Closed Islands', 'number-of-closed-islands', 'M', 'graph-grid', 'good', 58, [], 'Remove border-touching islands, then count'),

  // ==================== 14. Topological Sort ====================
  p(207, 'Course Schedule', 'course-schedule', 'M', 'topo-sort', 'must', 92, ['Google', 'Amazon', 'Meta', 'Uber', 'Microsoft', 'DoorDash'], 'Cycle detection via Kahn\'s BFS or 3-color DFS'),
  p(210, 'Course Schedule II', 'course-schedule-ii', 'M', 'topo-sort', 'must', 87, ['Amazon', 'Google', 'DoorDash', 'Uber', 'Meta'], 'Return valid dependency ordering'),

  // ==================== 15. Union-Find ====================
  p(721, 'Accounts Merge', 'accounts-merge', 'M', 'union-find', 'must', 84, ['Meta', 'Google', 'Amazon', 'Uber', 'Stripe'], 'Merge equivalence classes by shared email; Stripe record linkage cousin'),
  p(547, 'Number of Provinces', 'number-of-provinces', 'M', 'union-find', 'must', 79, ['Amazon', 'Google', 'DoorDash'], 'Clean connected-components drill'),
  p(684, 'Redundant Connection', 'redundant-connection', 'M', 'union-find', 'good', 75, ['Google', 'Amazon', 'Microsoft'], 'First edge whose endpoints are already connected'),

  // ==================== 16. Shortest Path (Dijkstra) ====================
  p(743, 'Network Delay Time', 'network-delay-time', 'M', 'dijkstra', 'must', 84, ['Uber', 'Lyft', 'DoorDash', 'NVIDIA', 'Google', 'Amazon'], 'Canonical weighted shortest path template'),
  p(787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'M', 'dijkstra', 'good', 79, ['Uber', 'Amazon', 'Google', 'Meta'], 'Bounded-stops Bellman-Ford or state-aware Dijkstra'),
  p(1631, 'Path With Minimum Effort', 'path-with-minimum-effort', 'M', 'dijkstra', 'good', 75, ['Google', 'Uber', 'DoorDash'], 'Minimax path weight on a grid'),

  // ==================== 17. Design & OOP ====================
  p(146, 'LRU Cache', 'lru-cache', 'M', 'design', 'must', 97, ['Amazon', 'Microsoft', 'Meta', 'Google', 'Uber', 'DoorDash', 'Stripe'], '#1 design question in Big Tech; HashMap + Doubly Linked List'),
  p(380, 'Insert Delete GetRandom O(1)', 'insert-delete-getrandom-o1', 'M', 'design', 'must', 86, ['Meta', 'Amazon', 'Uber', 'Google', 'Microsoft'], 'Array + value-to-index map with swap-with-last delete'),
  p(981, 'Time Based Key-Value Store', 'time-based-key-value-store', 'M', 'design', 'must', 85, ['Lyft', 'Google', 'Amazon', 'Databricks', 'Stripe'], 'Per-key timestamp array + binary search; top Lyft pick'),
  p(1396, 'Design Underground System', 'design-underground-system', 'M', 'design', 'good', 76, ['Uber', 'Amazon', 'Bloomberg', 'Stripe'], 'Two-map O(1) transit average tracker'),
  p(1146, 'Snapshot Array', 'snapshot-array', 'M', 'design', 'good', 75, ['Google', 'Amazon', 'Lyft', 'Databricks'], 'Per-index version history + binary search'),
  p(933, 'Number of Recent Calls', 'number-of-recent-calls', 'E', 'design', 'good', 73, ['Databricks', 'Google', 'Amazon'], 'Free twin of Databricks #1 Design Hit Counter'),
  p(2043, 'Simple Bank System', 'simple-bank-system', 'M', 'design', 'good', 71, ['Stripe', 'Instacart', 'Uber'], 'Warm-up for CodeSignal multi-level banking practical (P3)'),
  p(355, 'Design Twitter', 'design-twitter', 'M', 'design', 'good', 70, ['Amazon', 'Google', 'Meta'], 'K-way merge feed over recent posts'),

  // ==================== 18. Matrix & Command Simulation ====================
  p(54, 'Spiral Matrix', 'spiral-matrix', 'M', 'simulation', 'must', 87, ['Databricks', 'Amazon', 'Microsoft', 'Google', 'Meta'], 'Shrinking 4-wall bounds'),
  p(48, 'Rotate Image', 'rotate-image', 'M', 'simulation', 'must', 84, ['Amazon', 'Microsoft', 'Google', 'Meta'], 'Transpose + reverse each row in-place'),
  p(874, 'Walking Robot Simulation', 'walking-robot-simulation', 'M', 'simulation', 'must', 82, ['Shopify', 'Databricks'], 'Shopify\'s #1 most repeated intern coding problem'),
  p(68, 'Text Justification', 'text-justification', 'H', 'simulation', 'good', 76, ['Google', 'Uber', 'Amazon', 'Airbnb'], 'Careful edge-case implementation; Faire/Google classic'),
  p(289, 'Game of Life', 'game-of-life', 'M', 'simulation', 'good', 72, ['Databricks', 'Amazon', 'Google', 'Microsoft'], 'In-place state-transition encoding'),
  // Matrix implementation reps (careful indexing under a clock): no company tags, picked for the skill they drill
  p(73, 'Set Matrix Zeroes', 'set-matrix-zeroes', 'M', 'simulation', 'good', 69, [], 'Mark rows and columns first, then write: never mutate while scanning'),
  p(1861, 'Rotating the Box', 'rotating-the-box', 'M', 'simulation', 'good', 66, [], 'Gravity per row, then rotate: the falling-blocks grid shape'),
  p(498, 'Diagonal Traverse', 'diagonal-traverse', 'M', 'simulation', 'good', 65, [], 'Walk diagonals by r + c; the direction flips every diagonal'),
  p(59, 'Spiral Matrix II', 'spiral-matrix-ii', 'M', 'simulation', 'good', 64, [], 'Spiral fill with four shrinking bounds'),
  p(1260, 'Shift 2D Grid', 'shift-2d-grid', 'E', 'simulation', 'good', 62, [], 'Flat index i maps to (floor(i / n), i % n)'),
  p(2257, 'Count Unguarded Cells in the Grid', 'count-unguarded-cells-in-the-grid', 'M', 'simulation', 'good', 60, [], 'Ray-walk from each guard in 4 directions, stop at walls'),
  p(1914, 'Cyclically Rotating a Grid', 'cyclically-rotating-a-grid', 'M', 'simulation', 'good', 58, [], 'Peel each layer into a list, rotate it, write it back'),
  p(1275, 'Find Winner on a Tic Tac Toe Game', 'find-winner-on-a-tic-tac-toe-game', 'E', 'simulation', 'good', 56, [], 'Row, column and diagonal counters per player'),
  p(885, 'Spiral Matrix III', 'spiral-matrix-iii', 'M', 'simulation', 'good', 54, [], 'Step lengths 1,1,2,2,3,3...; skip cells outside the grid'),
  p(657, 'Robot Return to Origin', 'robot-return-to-origin', 'E', 'simulation', 'good', 52, [], 'Direction vectors warm-up'),

  // ==================== 19. Dynamic Programming (1-D) ====================
  p(53, 'Maximum Subarray', 'maximum-subarray', 'M', 'dp-1d', 'must', 93, ['Amazon', 'Google', 'Microsoft', 'Meta', 'Uber'], 'Kadane\'s algorithm: extend current or start fresh'),
  p(322, 'Coin Change', 'coin-change', 'M', 'dp-1d', 'must', 89, ['Amazon', 'Google', 'Microsoft', 'Meta', 'Uber'], 'Unbounded knapsack minimum-count template'),
  p(139, 'Word Break', 'word-break', 'M', 'dp-1d', 'must', 87, ['Amazon', 'Meta', 'Google', 'Microsoft'], 'Prefix feasibility check with dictionary set'),
  p(198, 'House Robber', 'house-robber', 'M', 'dp-1d', 'must', 85, ['Google', 'Amazon', 'Microsoft', 'Meta'], 'Take-or-skip recurrence in O(1) space'),
  p(70, 'Climbing Stairs', 'climbing-stairs', 'E', 'dp-1d', 'must', 82, ['Amazon', 'Google', 'Microsoft'], 'Recursion -> memo -> bottom-up table progression'),
  p(300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'M', 'dp-1d', 'must', 84, ['Google', 'Amazon', 'Microsoft', 'Meta'], 'Know O(n²) state transition and O(n log n) patience tails'),
  p(416, 'Partition Equal Subset Sum', 'partition-equal-subset-sum', 'M', 'dp-1d', 'must', 81, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Canonical 0/1 knapsack boolean reachability'),
  p(91, 'Decode Ways', 'decode-ways', 'M', 'dp-1d', 'good', 78, ['Meta', 'Amazon', 'Google', 'Microsoft'], '1-digit and 2-digit valid decode transitions; watch leading zeros'),
  p(152, 'Maximum Product Subarray', 'maximum-product-subarray', 'M', 'dp-1d', 'good', 76, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'Track both running max and running min for sign flips'),
  p(213, 'House Robber II', 'house-robber-ii', 'M', 'dp-1d', 'good', 74, ['Databricks'], 'Circle: run House Robber without the last, then without the first'),
  p(518, 'Coin Change II', 'coin-change-ii', 'M', 'dp-1d', 'good', 72, ['Microsoft'], 'Count combinations: coin loop outside'),

  // ==================== 25. Dynamic Programming (2-D) ====================
  p(1143, 'Longest Common Subsequence', 'longest-common-subsequence', 'M', 'dp-2d', 'must', 84, ['Google', 'Amazon', 'Meta', 'Microsoft'], 'Canonical two-string 2-D table'),
  p(62, 'Unique Paths', 'unique-paths', 'M', 'dp-2d', 'must', 81, ['Google', 'Amazon', 'Meta', 'Microsoft'], 'Grid path-counting recurrence'),
  p(72, 'Edit Distance', 'edit-distance', 'M', 'dp-2d', 'good', 79, ['Google', 'Amazon', 'Microsoft', 'Meta'], 'Insert / delete / replace transitions'),
  p(329, 'Longest Increasing Path in a Matrix', 'longest-increasing-path-in-a-matrix', 'H', 'dp-2d', 'good', 77, ['Google', 'Meta', 'Amazon'], 'Memoized DFS over strictly increasing DAG cells'),

  // ==================== 20. Backtracking ====================
  p(79, 'Word Search', 'word-search', 'M', 'backtracking', 'must', 86, ['Amazon', 'Microsoft', 'Meta', 'Google', 'Uber'], 'Grid path DFS with in-place visited mark & restore'),
  p(22, 'Generate Parentheses', 'generate-parentheses', 'M', 'backtracking', 'must', 85, ['Amazon', 'Google', 'Meta', 'Microsoft'], 'Track open and close counts; prune invalid branches early'),
  p(78, 'Subsets', 'subsets', 'M', 'backtracking', 'must', 83, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'Core choose/explore/unchoose template'),
  p(46, 'Permutations', 'permutations', 'M', 'backtracking', 'must', 83, ['Amazon', 'Meta', 'Google', 'Microsoft'], 'Track used elements across positions'),
  p(17, 'Letter Combinations of a Phone Number', 'letter-combinations-of-a-phone-number', 'M', 'backtracking', 'must', 82, ['Google', 'Amazon', 'Microsoft', 'Lyft', 'Pinterest'], 'Digit-by-digit branching'),
  p(39, 'Combination Sum', 'combination-sum', 'M', 'backtracking', 'good', 77, ['Meta', 'Amazon', 'Google', 'Uber'], 'Reusable candidate index pruning'),
  p(90, 'Subsets II', 'subsets-ii', 'M', 'backtracking', 'good', 70, [], 'Sort, then skip a repeated value at the same position'),

  // ==================== 21. Trie (Prefix Tree) ====================
  p(208, 'Implement Trie (Prefix Tree)', 'implement-trie-prefix-tree', 'M', 'trie', 'must', 85, ['Google', 'Amazon', 'Lyft', 'Microsoft', 'Meta'], 'Core insert / search / startsWith structure'),
  p(1268, 'Search Suggestions System', 'search-suggestions-system', 'M', 'trie', 'good', 76, ['Amazon', 'Google', 'DoorDash'], 'Autocomplete top-3; sort + binary search or prefix tree'),
  p(211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'M', 'trie', 'good', 74, ['Meta', 'Amazon', 'Google'], 'Wildcard dot DFS over prefix tree'),
  p(212, 'Word Search II', 'word-search-ii', 'H', 'trie', 'good', 73, ['Amazon', 'Uber', 'Google', 'Microsoft'], 'Multi-word grid search with prefix pruning'),

  // ==================== 22. Greedy ====================
  p(121, 'Best Time to Buy and Sell Stock', 'best-time-to-buy-and-sell-stock', 'E', 'greedy', 'must', 95, ['Amazon', 'Meta', 'Google', 'Microsoft', 'Uber'], 'Track running minimum price; universal Big Tech warm-up'),
  p(767, 'Reorganize String', 'reorganize-string', 'M', 'greedy', 'must', 83, ['Amazon', 'Google', 'Meta', 'Uber'], 'Amazon top-10 (2026); place highest-frequency chars greedily'),
  p(55, 'Jump Game', 'jump-game', 'M', 'greedy', 'must', 82, ['Amazon', 'Google', 'Meta', 'Microsoft'], 'Track farthest reachable index'),
  p(134, 'Gas Station', 'gas-station', 'M', 'greedy', 'good', 78, ['Amazon', 'Google', 'Microsoft', 'Meta'], 'If total gas >= cost, reset start whenever tank dips below 0'),
  p(763, 'Partition Labels', 'partition-labels', 'M', 'greedy', 'good', 75, ['Amazon', 'Meta', 'Google'], 'Extend current cut to farthest last-occurrence'),
  p(846, 'Hand of Straights', 'hand-of-straights', 'M', 'greedy', 'good', 74, ['Google', 'Amazon'], 'Always form groups starting from smallest remaining card'),

  // ==================== 23. Line Sweep & Difference Array ====================
  p(253, 'Meeting Rooms II', 'meeting-rooms-ii', 'M', 'line-sweep', 'must', 89, ['Amazon', 'Google', 'Meta', 'Microsoft', 'Uber', 'DoorDash'], 'Max concurrent events; free version on NeetCode'),
  p(1094, 'Car Pooling', 'car-pooling', 'M', 'line-sweep', 'good', 76, ['Lyft', 'Uber', 'Amazon', 'Google'], 'Lyft top-10; delta array / event sweep'),
  p(1109, 'Corporate Flight Bookings', 'corporate-flight-bookings', 'M', 'line-sweep', 'good', 66, ['Amazon', 'Google'], 'Classic range-add difference array'),

  // ==================== 24. Bit Manipulation ====================
  p(136, 'Single Number', 'single-number', 'E', 'bits', 'good', 74, ['Meta', 'Amazon', 'Google', 'Microsoft'], 'XOR cancels pairs in O(1) space'),
  p(268, 'Missing Number', 'missing-number', 'E', 'bits', 'good', 70, ['Amazon', 'Microsoft', 'Meta'], 'Gauss sum or XOR with indices'),
  p(191, 'Number of 1 Bits', 'number-of-1-bits', 'E', 'bits', 'good', 64, ['Amazon', 'Microsoft', 'NVIDIA'], 'n & (n - 1) strips lowest set bit'),
  p(231, 'Power of Two', 'power-of-two', 'E', 'bits', 'good', 58, ['Google', 'Amazon'], 'n > 0 && (n & (n - 1)) === 0'),
];

// Deterministic pattern-interleaved order for Blind / Mixed Practice:
// Must-Do problems come first (highest frequency near the top), then Good-to-Do.
// Consecutive problems never share the same pattern when another pattern is available.
function buildBlindOrder(list) {
  const interleave = (items) => {
    const pool = [...items].sort((a, b) => b.freq - a.freq || Number(a.lc) - Number(b.lc));
    const out = [];
    let lastPat = '';
    while (pool.length) {
      let idx = pool.findIndex((x) => x.pattern !== lastPat);
      if (idx === -1) idx = 0;
      const [picked] = pool.splice(idx, 1);
      out.push(picked);
      lastPat = picked.pattern;
    }
    return out;
  };
  const must = interleave(list.filter((x) => x.tier === 'must'));
  const good = interleave(list.filter((x) => x.tier === 'good'));
  return [...must, ...good].map((x, i) => ({ ...x, blindRank: i + 1 }));
}

function getCatalog() {
  const ordered = buildBlindOrder(PROBLEMS);
  const byLc = new Map(ordered.map((x) => [x.lc, x]));
  const categories = CATEGORIES.map((cat) => {
    const items = ordered
      .filter((x) => x.pattern === cat.id)
      // Within each category: Must-Do first (strictly by freq desc), then Good-to-Do (strictly by freq desc) — NOT by difficulty!
      .sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'must' ? -1 : 1) || b.freq - a.freq || Number(a.lc) - Number(b.lc));
    return { ...cat, count: items.length, mustCount: items.filter((x) => x.tier === 'must').length, items };
  }).filter((c) => c.count > 0);
  return {
    categories,
    problems: ordered,
    companies: COMPANIES,
    byLc,
    counts: {
      total: ordered.length,
      must: ordered.filter((x) => x.tier === 'must').length,
      good: ordered.filter((x) => x.tier === 'good').length,
    },
  };
}

function findCatalogProblem(lc) {
  const found = PROBLEMS.find((x) => x.lc === String(lc));
  if (!found) return null;
  return { ...found, name: found.title };
}

module.exports = { CATEGORIES, COMPANIES, PROBLEMS, getCatalog, findCatalogProblem };
