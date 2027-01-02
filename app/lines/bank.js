// The question bank of the critical-line drill: Must Do problems with the one line missing where the idea lives.
// Each entry: { lc, prompt, why, spec, tests: [{ args, out }], js: { code, answer, wrong }, py: { code, answer, wrong } }
//   spec    as in app/oa/runner.js: { io: 'function' | 'class', fn }
//   code    the whole solution, with the token /*LINE*/ (JavaScript) or #LINE# (Python) alone on its line
//   wrong   believable mistakes: lines.test.js checks that the tests catch every one of them
// The code follows the worked solutions in PATTERNS.md. Comments that would give the line away are left out.
// Keep the tests small, and at most 8 per problem: the runner works on 4 at a time, and a line that loops forever
// costs the full time limit on every one of them.
module.exports = [
  {
    lc: '1',
    prompt: 'No partner has been found yet. Remember this number, so that a later partner can find it and its position.',
    why: 'A later number looks up the value it is missing and wants an index back, so the map goes from value to index. Storing after the check also stops a number from pairing with itself.',
    spec: { io: 'function', fn: 'twoSum' },
    tests: [
      { args: [[2, 7, 11, 15], 9], out: [0, 1] },
      { args: [[3, 2, 4], 6], out: [1, 2] },
      { args: [[3, 3], 6], out: [0, 1] },
      { args: [[1, 5, 8, 3], 11], out: [2, 3] },
      { args: [[-3, 4, 3, 90], 0], out: [0, 2] },
      { args: [[0, 4, 3, 0], 0], out: [0, 3] },
      { args: [[9, -3], 6], out: [0, 1] },
      { args: [[0, -4], -4], out: [0, 1] },
    ],
    js: {
      code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];             // the partner that would complete the pair
    if (seen.has(need)) return [seen.get(need), i];
    /*LINE*/
  }
}`,
      answer: 'seen.set(nums[i], i);',
      wrong: ['seen.set(i, nums[i]);', 'seen.set(need, i);', 'seen.set(nums[i], nums[i]);'],
    },
    py: {
      code: `def twoSum(nums, target):
    seen = {}
    for i in range(len(nums)):
        need = target - nums[i]                # the partner that would complete the pair
        if need in seen:
            return [seen[need], i]
        #LINE#`,
      answer: 'seen[nums[i]] = i',
      wrong: ['seen[i] = nums[i]', 'seen[need] = i', 'seen[nums[i]] = nums[i]'],
    },
  },
  {
    lc: '3',
    prompt: 'Decide how long the window must keep shrinking before the new character may join it. This line opens the block below it.',
    why: 'The old copy of the character can be anywhere in the window, so one step is not always enough. The left side keeps moving until that copy is gone.',
    spec: { io: 'function', fn: 'lengthOfLongestSubstring' },
    tests: [
      { args: ['abcabcbb'], out: 3 },
      { args: ['bbbbb'], out: 1 },
      { args: ['pwwkew'], out: 3 },
      { args: ['abba'], out: 2 },
      { args: ['dvdf'], out: 3 },
      { args: ['tmmzuxt'], out: 5 },
      { args: [''], out: 0 },
      { args: ['abcd'], out: 4 },
    ],
    js: {
      code: `function lengthOfLongestSubstring(s) {
  const seen = new Set();                      // characters currently in the window
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    /*LINE*/
      seen.delete(s[left]);
      left++;
    }
    seen.add(ch);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      answer: 'while (seen.has(ch)) {',
      wrong: ['if (seen.has(ch)) {', 'while (seen.has(s[left])) {', 'while (!seen.has(ch) && left < right) {'],
    },
    py: {
      code: `def lengthOfLongestSubstring(s):
    seen = set()                               # characters currently in the window
    left = 0
    best = 0
    for right in range(len(s)):
        ch = s[right]
        #LINE#
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best`,
      answer: 'while ch in seen:',
      wrong: ['if ch in seen:', 'while s[left] in seen:', 'while ch not in seen and left < right:'],
    },
  },
  {
    lc: '424',
    prompt: 'Decide when the window needs more replacements than allowed and has to shrink. This line opens the block below it.',
    why: 'The cheapest way to make a window uniform is to keep its most common letter and replace the rest. So the cost is the window length minus that count, and the window is too long once the cost is above k.',
    spec: { io: 'function', fn: 'characterReplacement' },
    tests: [
      { args: ['ABAB', 2], out: 4 },
      { args: ['AABABBA', 1], out: 4 },
      { args: ['AAAA', 0], out: 4 },
      { args: ['ABCDE', 1], out: 2 },
      { args: ['A', 0], out: 1 },
      { args: ['BAAAB', 2], out: 5 },
      { args: ['ABAA', 0], out: 2 },
    ],
    js: {
      code: `function characterReplacement(s, k) {
  const count = new Map();                     // letter -> copies in the window
  let left = 0;
  let maxCount = 0;                            // most copies of one letter seen in a window
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    count.set(ch, (count.get(ch) || 0) + 1);
    maxCount = Math.max(maxCount, count.get(ch));
    /*LINE*/
      count.set(s[left], count.get(s[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      answer: 'while ((right - left + 1) - maxCount > k) {',
      wrong: ['while ((right - left + 1) - maxCount >= k) {', 'while (right - left - maxCount > k) {', 'while (right - left + 1 > k) {'],
    },
    py: {
      code: `def characterReplacement(s, k):
    count = {}                                 # letter -> copies in the window
    left = 0
    maxCount = 0                               # most copies of one letter seen in a window
    best = 0
    for right in range(len(s)):
        ch = s[right]
        count[ch] = count.get(ch, 0) + 1
        maxCount = max(maxCount, count[ch])
        #LINE#
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      answer: 'while (right - left + 1) - maxCount > k:',
      wrong: ['while (right - left + 1) - maxCount >= k:', 'while right - left - maxCount > k:', 'while right - left + 1 > k:'],
    },
  },
  {
    lc: '15',
    prompt: 'Recognise a first number that would only produce triplets you already have. This line opens the block below it.',
    why: 'After sorting, equal numbers stand next to each other. Comparing with the number before keeps the first copy and skips the rest. Comparing with the number after would lose triplets that use the same value twice.',
    spec: { io: 'function', fn: 'threeSum' },
    tests: [
      { args: [[-1, 0, 1, 2, -1, -4]], out: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], out: [] },
      { args: [[0, 0, 0]], out: [[0, 0, 0]] },
      { args: [[0, 0, 0, 0]], out: [[0, 0, 0]] },
      { args: [[-2, 0, 0, 2, 2]], out: [[-2, 0, 2]] },
      { args: [[-2, -2, -2, 1, 1, 4]], out: [[-2, -2, 4], [-2, 1, 1]] },
      { args: [[1, -1, 0, -5, -4]], out: [[-1, 0, 1]] },
      { args: [[2, 2, -2, 0, -4]], out: [[-4, 2, 2], [-2, 0, 2]] },
    ],
    js: {
      code: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const triplets = [];
  for (let i = 0; i < nums.length - 2; i++) {
    /*LINE*/
      continue;
    }
    let l = i + 1;                             // now Two Sum II on the part right of i
    let r = nums.length - 1;
    while (l < r) {
      const total = nums[i] + nums[l] + nums[r];
      if (total < 0) {
        l++;                                   // need a bigger sum
      } else if (total > 0) {
        r--;                                   // need a smaller sum
      } else {
        triplets.push([nums[i], nums[l], nums[r]]);
        l++;
        r--;
        while (l < r && nums[l] === nums[l - 1]) {
          l++;
        }
      }
    }
  }
  return triplets;
}`,
      answer: 'if (i > 0 && nums[i] === nums[i - 1]) {',
      wrong: ['if (nums[i] === nums[i + 1]) {', 'if (i > 0 && nums[i] === nums[i + 1]) {', 'if (i > 1 && nums[i] === nums[i - 1]) {'],
    },
    py: {
      code: `def threeSum(nums):
    nums.sort()
    triplets = []
    for i in range(len(nums) - 2):
        #LINE#
            continue
        l = i + 1                              # now Two Sum II on the part right of i
        r = len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1                         # need a bigger sum
            elif total > 0:
                r -= 1                         # need a smaller sum
            else:
                triplets.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return triplets`,
      answer: 'if i > 0 and nums[i] == nums[i - 1]:',
      // without the guard, nums[-1] is the last number in Python
      wrong: ['if nums[i] == nums[i + 1]:', 'if nums[i] == nums[i - 1]:', 'if i > 1 and nums[i] == nums[i - 1]:'],
    },
  },
  {
    lc: '560',
    prompt: 'Count every subarray that ends at this number and has the wanted sum.',
    why: 'A subarray sum is the running sum now minus an earlier one. So every earlier running sum equal to prefix - k gives one subarray, and there can be several of them.',
    spec: { io: 'function', fn: 'subarraySum' },
    tests: [
      { args: [[1, 1, 1], 2], out: 2 },
      { args: [[1, 2, 3], 3], out: 2 },
      { args: [[1, -1, 0], 0], out: 3 },
      { args: [[0, 0, 0], 0], out: 6 },
      { args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], out: 4 },
      { args: [[1], 0], out: 0 },
      { args: [[-1, -1, 1], -1], out: 3 },
    ],
    js: {
      code: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);              // running sum -> times seen so far; 0 = nothing taken yet
  let prefix = 0;
  let count = 0;
  for (const x of nums) {
    prefix += x;
    /*LINE*/
    seen.set(prefix, (seen.get(prefix) || 0) + 1);
  }
  return count;
}`,
      answer: 'count += seen.get(prefix - k) || 0;',
      wrong: ['if (seen.has(prefix - k)) count++;', 'count += seen.get(k - prefix) || 0;', 'if (prefix === k) count++;'],
    },
    py: {
      code: `def subarraySum(nums, k):
    seen = {0: 1}                              # running sum -> times seen so far; 0 = nothing taken yet
    prefix = 0
    count = 0
    for x in nums:
        prefix += x
        #LINE#
        seen[prefix] = seen.get(prefix, 0) + 1
    return count`,
      answer: 'count += seen.get(prefix - k, 0)',
      wrong: ['if prefix - k in seen: count += 1', 'count += seen.get(k - prefix, 0)', 'if prefix == k: count += 1'],
    },
  },
  {
    lc: '739',
    prompt: 'Keep going as long as today ends the wait of the most recent waiting day. This line opens the block below it.',
    why: 'The waiting days are never warmer towards the top, so the top one is always the first to be beaten. One warm day can end many waits, and an equal temperature ends none.',
    spec: { io: 'function', fn: 'dailyTemperatures' },
    tests: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], out: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 40, 50, 60]], out: [1, 1, 1, 0] },
      { args: [[75, 74, 73, 80]], out: [3, 2, 1, 0] },
      { args: [[70, 70, 71]], out: [2, 1, 0] },
      { args: [[50, 50, 50]], out: [0, 0, 0] },
      { args: [[60, 50, 40]], out: [0, 0, 0] },
      { args: [[55]], out: [0] },
    ],
    js: {
      code: `function dailyTemperatures(temperatures) {
  const answer = new Array(temperatures.length).fill(0);
  const waiting = [];                          // indices of days still waiting for a warmer day
  for (let today = 0; today < temperatures.length; today++) {
    /*LINE*/
      const colderDay = waiting.pop();
      answer[colderDay] = today - colderDay;
    }
    waiting.push(today);
  }
  return answer;
}`,
      answer: 'while (waiting.length > 0 && temperatures[today] > temperatures[waiting[waiting.length - 1]]) {',
      wrong: [
        'if (waiting.length > 0 && temperatures[today] > temperatures[waiting[waiting.length - 1]]) {',
        'while (waiting.length > 0 && temperatures[today] >= temperatures[waiting[waiting.length - 1]]) {',
        'while (waiting.length > 0 && temperatures[today] > waiting[waiting.length - 1]) {',
        'while (waiting.length > 1 && temperatures[today] > temperatures[waiting[waiting.length - 1]]) {',
      ],
    },
    py: {
      code: `def dailyTemperatures(temperatures):
    answer = [0] * len(temperatures)
    waiting = []                               # indices of days still waiting for a warmer day
    for today in range(len(temperatures)):
        #LINE#
            colderDay = waiting.pop()
            answer[colderDay] = today - colderDay
        waiting.append(today)
    return answer`,
      answer: 'while len(waiting) > 0 and temperatures[today] > temperatures[waiting[-1]]:',
      wrong: [
        'if len(waiting) > 0 and temperatures[today] > temperatures[waiting[-1]]:',
        'while len(waiting) > 0 and temperatures[today] >= temperatures[waiting[-1]]:',
        'while len(waiting) > 0 and temperatures[today] > waiting[-1]:',
        'while temperatures[today] > temperatures[waiting[-1]]:',
      ],
    },
  },
  {
    lc: '875',
    prompt: 'This speed is fast enough. Cut the search range without losing a possible answer.',
    why: 'A speed that works may itself be the slowest one that works, so it has to stay in the range. Only a speed that fails can be thrown away together with everything below it.',
    spec: { io: 'function', fn: 'minEatingSpeed' },
    tests: [
      { args: [[3, 6, 7, 11], 8], out: 4 },
      { args: [[30, 11, 23, 4, 20], 5], out: 30 },
      { args: [[30, 11, 23, 4, 20], 6], out: 23 },
      { args: [[1], 1], out: 1 },
      { args: [[10], 3], out: 4 },
      { args: [[10], 10], out: 1 },
      { args: [[2, 2], 2], out: 2 },
      { args: [[5, 9], 4], out: 5 },
    ],
    js: {
      code: `function minEatingSpeed(piles, h) {
  function canFinish(speed) {                  // at this speed, is every pile eaten within h hours?
    let hours = 0;
    for (const pile of piles) {
      hours += Math.ceil(pile / speed);
    }
    return hours <= h;
  }

  let lo = 1;                                  // slowest possible speed
  let hi = Math.max(...piles);                 // fast enough: one pile per hour
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (canFinish(mid)) {
      /*LINE*/
    } else {
      lo = mid + 1;                            // too slow: go faster
    }
  }
  return lo;
}`,
      answer: 'hi = mid;',
      wrong: ['hi = mid - 1;', 'lo = mid + 1;', 'return mid;'],
    },
    py: {
      code: `import math

def minEatingSpeed(piles, h):
    def canFinish(speed):                      # at this speed, is every pile eaten within h hours?
        hours = 0
        for pile in piles:
            hours += math.ceil(pile / speed)
        return hours <= h

    lo = 1                                     # slowest possible speed
    hi = max(piles)                            # fast enough: one pile per hour
    while lo < hi:
        mid = (lo + hi) // 2
        if canFinish(mid):
            #LINE#
        else:
            lo = mid + 1                       # too slow: go faster
    return lo`,
      answer: 'hi = mid',
      wrong: ['hi = mid - 1', 'lo = mid + 1', 'return mid'],
    },
  },
  {
    lc: '153',
    prompt: 'Decide whether the smallest number must lie to the right of the middle. This line opens the block below it.',
    why: 'Only when the middle is bigger than the right end does the drop, and so the minimum, lie between them. The left end cannot tell you: in a range that is already in order, the middle is bigger than the left end too.',
    spec: { io: 'function', fn: 'findMin' },
    tests: [
      { args: [[3, 4, 5, 1, 2]], out: 1 },
      { args: [[4, 5, 6, 7, 0, 1, 2]], out: 0 },
      { args: [[11, 13, 15, 17]], out: 11 },
      { args: [[2, 1]], out: 1 },
      { args: [[7, 1, 2, 4, 5]], out: 1 },
      { args: [[7, 8, -4, -2, 1, 5]], out: -4 },
      { args: [[6, 8, 12, 14, 1, 5]], out: 1 },
      { args: [[7]], out: 7 },
    ],
    js: {
      code: `function findMin(nums) {
  let l = 0;
  let r = nums.length - 1;
  while (l < r) {
    const m = Math.floor((l + r) / 2);
    /*LINE*/
      l = m + 1;
    } else {
      r = m;
    }
  }
  return nums[l];
}`,
      answer: 'if (nums[m] > nums[r]) {',
      wrong: ['if (nums[m] > nums[l]) {', 'if (nums[m] < nums[r]) {', 'if (nums[m] >= nums[l]) {'],
    },
    py: {
      code: `def findMin(nums):
    l = 0
    r = len(nums) - 1
    while l < r:
        m = (l + r) // 2
        #LINE#
            l = m + 1
        else:
            r = m
    return nums[l]`,
      answer: 'if nums[m] > nums[r]:',
      wrong: ['if nums[m] > nums[l]:', 'if nums[m] < nums[r]:', 'if nums[m] >= nums[l]:'],
    },
  },
  {
    lc: '56',
    prompt: 'These two overlap. Make the last merged interval cover both of them.',
    why: 'Sorting by start says nothing about the ends: the new interval can lie completely inside the last one. Taking the larger end keeps the merged interval from getting shorter.',
    spec: { io: 'function', fn: 'merge' },
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], out: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], out: [[1, 5]] },
      { args: [[[1, 10], [2, 3], [4, 5]]], out: [[1, 10]] },
      { args: [[[1, 4], [0, 4]]], out: [[0, 4]] },
      { args: [[[1, 4], [2, 3], [3, 8]]], out: [[1, 8]] },
      { args: [[[5, 6]]], out: [[5, 6]] },
      { args: [[[1, 2], [4, 6], [5, 9]]], out: [[1, 2], [4, 9]] },
      { args: [[[7, 9], [1, 6], [8, 10], [1, 6], [7, 11]]], out: [[1, 6], [7, 11]] },
    ],
    js: {
      code: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];    // undefined while merged is empty
    if (last && start <= last[1]) {
      /*LINE*/
    } else {
      merged.push([start, end]);               // gap (or the very first one): start a new interval
    }
  }
  return merged;
}`,
      answer: 'last[1] = Math.max(last[1], end);',
      wrong: ['last[1] = end;', 'merged[0][1] = Math.max(merged[0][1], end);', 'last[1] = Math.min(last[1], end);', 'last[1] = Math.max(last[1], start);'],
    },
    py: {
      code: `def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])
    merged = []
    for start, end in intervals:
        last = merged[-1] if merged else None  # None while merged is empty
        if last and start <= last[1]:
            #LINE#
        else:
            merged.append([start, end])        # gap (or the very first one): start a new interval
    return merged`,
      answer: 'last[1] = max(last[1], end)',
      wrong: ['last[1] = end', 'merged[0][1] = max(merged[0][1], end)', 'last[1] = min(last[1], end)', 'last[1] = max(last[1], start)'],
    },
  },
  {
    lc: '435',
    prompt: 'Put the intervals in the order that makes "keep it if it fits" the best choice every time.',
    why: 'The interval that finishes first leaves the most room for all the others, so keeping it is never worse. Ordering by start can keep one long interval that blocks many short ones.',
    spec: { io: 'function', fn: 'eraseOverlapIntervals' },
    tests: [
      { args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], out: 1 },
      { args: [[[1, 2], [1, 2], [1, 2]]], out: 2 },
      { args: [[[1, 6], [6, 7]]], out: 0 },
      { args: [[[1, 10], [2, 3], [4, 5]]], out: 1 },
      { args: [[[1, 100], [11, 22], [1, 11], [2, 12]]], out: 2 },
      { args: [[[1, 5], [4, 7], [6, 12]]], out: 1 },
      { args: [[[8, 12], [1, 9], [-5, 2]]], out: 1 },
      { args: [[[0, 6], [5, 6], [3, 5]]], out: 1 },
    ],
    js: {
      code: `function eraseOverlapIntervals(intervals) {
  /*LINE*/
  let removed = 0;
  let keptEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= keptEnd) {                    // fits after the last kept one: keep it
      keptEnd = end;
    } else {
      removed++;                               // overlaps: remove it
    }
  }
  return removed;
}`,
      answer: 'intervals.sort((a, b) => a[1] - b[1]);',
      wrong: ['intervals.sort((a, b) => a[0] - b[0]);', 'intervals.sort((a, b) => b[1] - a[1]);', 'intervals.sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]));', 'intervals.sort();'],
    },
    py: {
      code: `def eraseOverlapIntervals(intervals):
    #LINE#
    removed = 0
    keptEnd = -float("inf")
    for start, end in intervals:
        if start >= keptEnd:                   # fits after the last kept one: keep it
            keptEnd = end
        else:
            removed += 1                       # overlaps: remove it
    return removed`,
      answer: 'intervals.sort(key=lambda iv: iv[1])',
      wrong: ['intervals.sort(key=lambda iv: iv[0])', 'intervals.sort(key=lambda iv: -iv[1])', 'intervals.sort(key=lambda iv: iv[1] - iv[0])', 'intervals.sort()'],
    },
  },
  {
    lc: '253',
    prompt: 'Put the events in the order they must be counted. Think about a meeting that begins at the moment another one finishes.',
    why: 'Events go by time, and at the same time an end comes before a start, so the room that was just freed can be used again. The other way round counts one room too many.',
    spec: { io: 'function', fn: 'minMeetingRooms' },
    tests: [
      { args: [[[0, 30], [5, 10], [15, 20]]], out: 2 },
      { args: [[[7, 10], [2, 4]]], out: 1 },
      { args: [[[5, 8], [1, 5]]], out: 1 },
      { args: [[[1, 5], [5, 8]]], out: 1 },
      { args: [[[1, 3], [1, 3], [2, 4]]], out: 3 },
      { args: [[[9, 10], [4, 9], [4, 17]]], out: 2 },
      { args: [[[6, 7]]], out: 1 },
    ],
    js: {
      code: `function minMeetingRooms(intervals) {
  const events = [];
  for (const [start, end] of intervals) {
    events.push([start, 1]);                   // a meeting starts: +1 room
    events.push([end, -1]);                    // a meeting ends:   -1 room
  }
  /*LINE*/
  let rooms = 0;
  let maxRooms = 0;
  for (const [time, change] of events) {
    rooms += change;
    maxRooms = Math.max(maxRooms, rooms);
  }
  return maxRooms;
}`,
      answer: 'events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);',
      wrong: ['events.sort((a, b) => a[0] - b[0]);', 'events.sort((a, b) => a[0] - b[0] || b[1] - a[1]);', 'events.sort();'],
    },
    py: {
      code: `def minMeetingRooms(intervals):
    events = []
    for start, end in intervals:
        events.append((start, 1))              # a meeting starts: +1 room
        events.append((end, -1))               # a meeting ends:   -1 room
    #LINE#
    rooms = 0
    maxRooms = 0
    for time, change in events:
        rooms += change
        maxRooms = max(maxRooms, rooms)
    return maxRooms`,
      answer: 'events.sort()',
      wrong: ['events.sort(key=lambda e: e[0])', 'events.sort(key=lambda e: (e[0], -e[1]))', 'sorted(events)'],
    },
  },
  {
    lc: '994',
    prompt: 'Make sure that no other orange can rot this same one again.',
    why: 'Marking the neighbour at the moment it joins the next ring means it joins only once. Without the mark, two rotten oranges count the same fresh one twice and the fresh count is wrong.',
    spec: { io: 'function', fn: 'orangesRotting' },
    tests: [
      { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], out: 4 },
      { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], out: -1 },
      { args: [[[2, 1], [2, 1], [1, 1]]], out: 2 },
      { args: [[[2, 1, 1, 1]]], out: 3 },
      { args: [[[1, 1, 1, 1], [1, 2, 1, 1], [2, 1, 2, 1]]], out: 3 },
      { args: [[[1, 2], [1, 1]]], out: 2 },
      { args: [[[0, 2]]], out: 0 },
      { args: [[[1]]], out: -1 },
    ],
    js: {
      code: `function orangesRotting(grid) {
  const R = grid.length;
  const C = grid[0].length;
  let rotten = [];                             // this minute's ring of rotten oranges
  let fresh = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === 2) rotten.push([r, c]);
      if (grid[r][c] === 1) fresh++;
    }
  }
  const isFresh = (r, c) => r >= 0 && r < R && c >= 0 && c < C && grid[r][c] === 1;
  let minutes = 0;
  while (rotten.length > 0 && fresh > 0) {
    const newlyRotten = [];                    // one ring of the BFS = one minute
    for (const [r, c] of rotten) {
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (!isFresh(nr, nc)) continue;
        /*LINE*/
        fresh--;
        newlyRotten.push([nr, nc]);
      }
    }
    rotten = newlyRotten;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}`,
      answer: 'grid[nr][nc] = 2;',
      wrong: ['grid[r][c] = 2;', 'grid[nr][nc] === 2;', 'grid[nr][nc] = 1;'],
    },
    py: {
      code: `def orangesRotting(grid):
    R = len(grid)
    C = len(grid[0])
    rotten = []                                # this minute's ring of rotten oranges
    fresh = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 2:
                rotten.append((r, c))
            if grid[r][c] == 1:
                fresh += 1

    def isFresh(r, c):
        return 0 <= r < R and 0 <= c < C and grid[r][c] == 1

    minutes = 0
    while len(rotten) > 0 and fresh > 0:
        newlyRotten = []                       # one ring of the BFS = one minute
        for r, c in rotten:
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if not isFresh(nr, nc):
                    continue
                #LINE#
                fresh -= 1
                newlyRotten.append((nr, nc))
        rotten = newlyRotten
        minutes += 1
    return minutes if fresh == 0 else -1`,
      answer: 'grid[nr][nc] = 2',
      wrong: ['grid[r][c] = 2', 'grid[nr][nc] == 2', 'grid[nr][nc] = 1'],
    },
  },
  {
    lc: '210',
    prompt: 'Recognise the moment at which a course becomes ready to take. This line opens the block below it.',
    why: 'A course is ready exactly when its last unmet prerequisite is done. Courses in a cycle never get there, which is why the order can come out too short.',
    spec: { io: 'function', fn: 'findOrder' },
    tests: [
      { args: [2, [[1, 0]]], out: [0, 1] },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], out: [0, 1, 2, 3] },
      { args: [3, [[0, 1], [0, 2], [1, 2]]], out: [2, 1, 0] },
      { args: [1, []], out: [0] },
      { args: [2, [[1, 0], [0, 1]]], out: [] },
      { args: [4, [[1, 0], [2, 1], [1, 2], [3, 2]]], out: [] },
      { args: [4, [[1, 0], [2, 1], [3, 0], [3, 1], [3, 2]]], out: [0, 1, 2, 3] },
    ],
    js: {
      code: `function findOrder(numCourses, prerequisites) {
  const inDegree = new Array(numCourses).fill(0);   // prerequisites still unmet, per course
  const unlocks = [];                          // unlocks[p] = courses that need p
  for (let i = 0; i < numCourses; i++) {
    unlocks.push([]);
  }
  for (const [course, prereq] of prerequisites) {
    unlocks[prereq].push(course);
    inDegree[course]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (!inDegree[i]) queue.push(i);
  }

  const order = [];
  let head = 0;
  while (head < queue.length) {
    const course = queue[head];
    head++;
    order.push(course);
    for (const nextCourse of unlocks[course]) {
      inDegree[nextCourse]--;
      /*LINE*/
        queue.push(nextCourse);
      }
    }
  }
  return order.length === numCourses ? order : [];
}`,
      answer: 'if (inDegree[nextCourse] === 0) {',
      wrong: ['if (inDegree[nextCourse] >= 0) {', 'if (inDegree[nextCourse] === 1) {', 'if (inDegree[course] === 0) {'],
    },
    py: {
      code: `from collections import deque


def findOrder(numCourses, prerequisites):
    inDegree = [0] * numCourses                # prerequisites still unmet, per course
    unlocks = []                               # unlocks[p] = courses that need p
    for i in range(numCourses):
        unlocks.append([])
    for course, prereq in prerequisites:
        unlocks[prereq].append(course)
        inDegree[course] += 1

    queue = deque()
    for i in range(numCourses):
        if not inDegree[i]:
            queue.append(i)

    order = []
    while queue:
        course = queue.popleft()
        order.append(course)
        for nextCourse in unlocks[course]:
            inDegree[nextCourse] -= 1
            #LINE#
                queue.append(nextCourse)
    return order if len(order) == numCourses else []`,
      answer: 'if inDegree[nextCourse] == 0:',
      wrong: ['if inDegree[nextCourse] >= 0:', 'if inDegree[nextCourse] == 1:', 'if inDegree[course] == 0:'],
    },
  },
  {
    lc: '547',
    prompt: 'Join the two groups, so that every city in both of them ends up with the same root.',
    why: 'Linking one root under the other moves the whole group at once. Linking only the city itself leaves the rest of its group behind, and the same two provinces get merged twice.',
    spec: { io: 'function', fn: 'findCircleNum' },
    tests: [
      { args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], out: 2 },
      { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], out: 3 },
      { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], out: 1 },
      { args: [[[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 1, 1], [1, 0, 1, 1]]], out: 1 },
      { args: [[[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]]], out: 1 },
      { args: [[[1, 1, 0, 1], [1, 1, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]]], out: 1 },
      { args: [[[1, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]], out: 1 },
      { args: [[[1]]], out: 1 },
    ],
    js: {
      code: `function findCircleNum(isConnected) {
  const n = isConnected.length;
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);                            // every city starts as its own province
  }

  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];           // path halving
      x = parent[x];
    }
    return x;
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return false;         // already in the same province
    /*LINE*/
    return true;
  }

  let provinces = n;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (isConnected[i][j] === 1 && union(i, j)) {
        provinces--;                           // two provinces became one
      }
    }
  }
  return provinces;
}`,
      answer: 'parent[rootB] = rootA;',
      wrong: ['parent[b] = a;', 'parent[b] = rootA;', 'parent[a] = parent[b];'],
    },
    py: {
      code: `def findCircleNum(isConnected):
    n = len(isConnected)
    parent = []
    for i in range(n):
        parent.append(i)                       # every city starts as its own province

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]      # path halving
            x = parent[x]
        return x

    def union(a, b):
        rootA = find(a)
        rootB = find(b)
        if rootA == rootB:
            return False                       # already in the same province
        #LINE#
        return True

    provinces = n
    for i in range(n):
        for j in range(i + 1, n):
            if isConnected[i][j] == 1 and union(i, j):
                provinces -= 1                 # two provinces became one
    return provinces`,
      answer: 'parent[rootB] = rootA',
      wrong: ['parent[b] = a', 'parent[b] = rootA', 'rootB = rootA'],
    },
  },
  {
    lc: '53',
    prompt: 'Work out the best sum of a run that ends exactly at this number.',
    why: 'A run that ends here either extends the run before it or starts fresh at this number. Starting fresh wins whenever the earlier run is below zero.',
    spec: { io: 'function', fn: 'maxSubArray' },
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], out: 6 },
      { args: [[5, 4, -1, 7, 8]], out: 23 },
      { args: [[-3, -1, -2]], out: -1 },
      { args: [[2, -5, 3]], out: 3 },
      { args: [[1]], out: 1 },
      { args: [[3, -1, 3]], out: 5 },
      { args: [[-1, 0, -2]], out: 0 },
      { args: [[1, 3]], out: 4 },
    ],
    js: {
      code: `function maxSubArray(nums) {
  let best = nums[0];
  let cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    /*LINE*/
    best = Math.max(best, cur);
  }
  return best;
}`,
      answer: 'cur = Math.max(x, cur + x);',
      wrong: ['cur = cur + x;', 'cur = Math.max(0, cur + x);', 'cur = Math.max(cur, cur + x);'],
    },
    py: {
      code: `def maxSubArray(nums):
    best = nums[0]
    cur = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        #LINE#
        best = max(best, cur)
    return best`,
      answer: 'cur = max(x, cur + x)',
      wrong: ['cur = cur + x', 'cur = max(0, cur + x)', 'cur = max(cur, cur + x)'],
    },
  },
  {
    lc: '416',
    prompt: 'Go through the sums in an order that lets each number be used at most once. This line opens the block below it.',
    why: 'Going from the target down, dp[s - x] still holds the answer without this number. Going up, it may already include the number, which would then be used twice.',
    spec: { io: 'function', fn: 'canPartition' },
    tests: [
      { args: [[1, 5, 11, 5]], out: true },
      { args: [[1, 2, 5]], out: false },
      { args: [[2, 2, 3, 5]], out: false },
      { args: [[1, 2, 3, 5]], out: false },
      { args: [[1, 1]], out: true },
      { args: [[3, 3, 3, 4, 5]], out: true },
      { args: [[4, 4, 2, 2, 2, 2]], out: true },
      { args: [[2]], out: false },
    ],
    js: {
      code: `function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);   // dp[s] = can the numbers so far make the sum s?
  dp[0] = true;
  for (const x of nums) {
    /*LINE*/
      if (dp[s - x]) dp[s] = true;
    }
  }
  return dp[target];
}`,
      answer: 'for (let s = target; s >= x; s--) {',
      wrong: ['for (let s = x; s <= target; s++) {', 'for (let s = target; s > x; s--) {', 'for (let s = target - 1; s >= x; s--) {'],
    },
    py: {
      code: `def canPartition(nums):
    total = sum(nums)
    if total % 2 != 0:
        return False
    target = total // 2
    dp = [False] * (target + 1)                # dp[s] = can the numbers so far make the sum s?
    dp[0] = True
    for x in nums:
        #LINE#
            if dp[s - x]:
                dp[s] = True
    return dp[target]`,
      answer: 'for s in range(target, x - 1, -1):',
      wrong: ['for s in range(x, target + 1):', 'for s in range(target, x, -1):', 'for s in range(target - 1, x - 1, -1):'],
    },
  },
  {
    lc: '1143',
    prompt: 'The two letters match. Record the best length when both of them are used.',
    why: 'Using this pair uses up one letter of each text, so the best length before it is one step back in both. Stepping back in only one text could use the same letter twice.',
    spec: { io: 'function', fn: 'longestCommonSubsequence' },
    tests: [
      { args: ['abcde', 'ace'], out: 3 },
      { args: ['acbb', 'b'], out: 1 },
      { args: ['abc', 'def'], out: 0 },
      { args: ['aaaa', 'aa'], out: 2 },
      { args: ['aa', 'aaaa'], out: 2 },
      { args: ['a', 'aab'], out: 1 },
      { args: ['cc', 'cc'], out: 2 },
      { args: ['acc', 'ccac'], out: 2 },
    ],
    js: {
      code: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  // dp[i][j] = best length for the first i letters of text1 and the first j letters of text2
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        /*LINE*/
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}`,
      answer: 'dp[i][j] = 1 + dp[i - 1][j - 1];',
      wrong: ['dp[i][j] = 1 + dp[i - 1][j];', 'dp[i][j] = 1 + dp[i][j - 1];', 'dp[i][j] = dp[i - 1][j - 1];', 'dp[i][j] = 1 + Math.max(dp[i - 1][j], dp[i][j - 1]);'],
    },
    py: {
      code: `def longestCommonSubsequence(text1, text2):
    m = len(text1)
    n = len(text2)
    # dp[i][j] = best length for the first i letters of text1 and the first j letters of text2
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                #LINE#
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      answer: 'dp[i][j] = 1 + dp[i - 1][j - 1]',
      wrong: ['dp[i][j] = 1 + dp[i - 1][j]', 'dp[i][j] = 1 + dp[i][j - 1]', 'dp[i][j] = dp[i - 1][j - 1]', 'dp[i][j] = 1 + max(dp[i - 1][j], dp[i][j - 1])'],
    },
  },
  {
    lc: '78',
    prompt: 'Save the current subset so that later steps cannot change it.',
    why: 'There is only one path, and it keeps changing. Saving the path itself saves the same list again and again, and it is empty at the end. Every node is a subset, so there is no condition either.',
    spec: { io: 'function', fn: 'subsets' },
    tests: [
      { args: [[1, 2, 3]], out: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]] },
      { args: [[0]], out: [[], [0]] },
      { args: [[4, -1]], out: [[], [4], [4, -1], [-1]] },
    ],
    js: {
      code: `function subsets(nums) {
  const res = [];
  const path = [];
  function bt(start) {
    /*LINE*/
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);                      // choose
      bt(i + 1);                               // explore (only later numbers, so no duplicates)
      path.pop();                              // un-choose
    }
  }
  bt(0);
  return res;
}`,
      answer: 'res.push(path.slice());',
      wrong: ['res.push(path);', 'if (start === nums.length) res.push(path.slice());', 'if (path.length > 0) res.push(path.slice());', 'res.push(...path);'],
    },
    py: {
      code: `def subsets(nums):
    res = []
    path = []

    def bt(start):
        #LINE#
        for i in range(start, len(nums)):
            path.append(nums[i])               # choose
            bt(i + 1)                          # explore (only later numbers, so no duplicates)
            path.pop()                         # un-choose

    bt(0)
    return res`,
      answer: 'res.append(path[:])',
      wrong: ['res.append(path)', 'if start == len(nums): res.append(path[:])', 'if path: res.append(path[:])', 'res.extend(path)'],
    },
  },
  {
    lc: '55',
    prompt: 'Update how far you can get, now that you can stand on this index.',
    why: 'A jump from here lands at most nums[i] further than i. The old reach can still be larger, so a short jump must not pull it back.',
    spec: { io: 'function', fn: 'canJump' },
    tests: [
      { args: [[2, 3, 1, 1, 4]], out: true },
      { args: [[3, 2, 1, 0, 4]], out: false },
      { args: [[2, 0, 0]], out: true },
      { args: [[1, 0, 1, 0]], out: false },
      { args: [[2, 3, 0, 0, 0, 2]], out: false },
      { args: [[2, 3, 0, 0, 0]], out: true },
      { args: [[2, 0, 1, 0]], out: true },
      { args: [[3, 1, 0, 0]], out: true },
    ],
    js: {
      code: `function canJump(nums) {
  let reach = 0;                               // furthest index reachable so far
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;               // can't even get to i
    /*LINE*/
  }
  return true;
}`,
      answer: 'reach = Math.max(reach, i + nums[i]);',
      wrong: ['reach = i + nums[i];', 'if (nums[i] > reach) reach = i + nums[i];', 'if (nums[i] > 0) reach = i + nums[i];', 'reach += nums[i];', 'reach = Math.max(reach, nums[i]);', 'reach = Math.max(reach, i + nums[i] + 1);'],
    },
    py: {
      code: `def canJump(nums):
    reach = 0                                  # furthest index reachable so far
    for i in range(len(nums)):
        if i > reach:                          # can't even get to i
            return False
        #LINE#
    return True`,
      answer: 'reach = max(reach, i + nums[i])',
      wrong: ['reach = i + nums[i]', 'if nums[i] > reach: reach = i + nums[i]', 'if nums[i] > 0: reach = i + nums[i]', 'reach += nums[i]', 'reach = max(reach, nums[i])', 'reach = max(reach, i + nums[i] + 1)'],
    },
  },
  {
    lc: '981',
    prompt: 'Decide whether the entry in the middle is early enough to be a possible answer. This line opens the block below it.',
    why: 'The question is for the latest value at or before the asked time, so an entry from exactly that time counts too. It is a candidate, and the search goes on to the right for a later one.',
    spec: { io: 'class', fn: 'TimeMap' },
    tests: [
      { args: [['set', 'foo', 'bar', 1], ['get', 'foo', 1], ['get', 'foo', 3], ['set', 'foo', 'bar2', 4], ['get', 'foo', 4], ['get', 'foo', 5]], out: [null, 'bar', 'bar', null, 'bar2', 'bar2'] },
      { args: [['set', 'a', 'x', 10], ['set', 'a', 'y', 20], ['get', 'a', 5], ['get', 'a', 10], ['get', 'a', 15], ['get', 'a', 25]], out: [null, null, '', 'x', 'x', 'y'] },
      { args: [['get', 'none', 1]], out: [''] },
      { args: [['set', 'b', 'u', 1], ['set', 'b', 'v', 5], ['set', 'b', 'w', 7], ['get', 'b', 2], ['get', 'b', 6]], out: [null, null, null, 'u', 'v'] },
      { args: [['set', 'c', 'x', 3], ['get', 'c', 2], ['get', 'c', 0]], out: [null, '', ''] },
      { args: [['set', 'k', 'p', 1], ['set', 'k', 'q', 2], ['set', 'k', 'r', 3], ['set', 'k', 's', 4], ['get', 'k', 2], ['get', 'k', 3], ['get', 'k', 9]], out: [null, null, null, null, 'q', 'r', 's'] },
    ],
    js: {
      code: `class TimeMap {
  constructor() {
    this.store = new Map();                    // key -> [[time, value], ...], oldest first
  }
  set(key, value, timestamp) {
    if (!this.store.has(key)) this.store.set(key, []);
    this.store.get(key).push([timestamp, value]);   // timestamps only increase: stays sorted
  }
  get(key, timestamp) {
    const history = this.store.get(key) || [];
    let answer = "";
    let lo = 0;
    let hi = history.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const [time, value] = history[mid];
      /*LINE*/
        answer = value;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return answer;
  }
}`,
      answer: 'if (time <= timestamp) {',
      wrong: ['if (time < timestamp) {', 'if (time === timestamp) {', 'if (time >= timestamp) {'],
    },
    py: {
      code: `from collections import defaultdict


class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)         # key -> [(time, value), ...], oldest first

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))   # timestamps only increase: stays sorted

    def get(self, key, timestamp):
        history = self.store.get(key, [])
        answer = ""
        lo = 0
        hi = len(history) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            time, value = history[mid]
            #LINE#
                answer = value
                lo = mid + 1
            else:
                hi = mid - 1
        return answer`,
      answer: 'if time <= timestamp:',
      wrong: ['if time < timestamp:', 'if time == timestamp:', 'if time >= timestamp:'],
    },
  },
];
