import type { SupportedLanguage, TestCase } from "@/lib/schemas";

export interface SeedCodingProblem {
  slug: string;
  title: string;
  difficulty: "Normal" | "Intermediate" | "Hard";
  tags: string[];
  description: string;
  constraints: string[];
  hints: string[];
  starterCodeJson: Record<SupportedLanguage, string>;
  testCasesJson: TestCase[];
}

export const SEED_CODING_PROBLEMS: SeedCodingProblem[] = [
  {
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "Normal",
    tags: ["Arrays", "Hash Maps"],
    description:
      "Given an array of integers `nums` (line 1, space-separated) and an integer `target` (line 2), print the 0-based indices `i j` of the two numbers such that they add up to `target`.\n\nYou may assume that each input has exactly one solution, and you may not use the same element twice.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "Only one valid answer exists.",
      "Target time complexity: O(n)",
    ],
    hints: [
      "A brute-force nested loop checks all pairs in O(n^2). Can you look up the complement `target - nums[i]` in O(1)?",
      "Store previously seen values and their indices in a Hash Map as you iterate.",
    ],
    starterCodeJson: {
      python: `import sys

def solve(nums, target):
    # Return [i, j]
    seen = {}
    for i, num in enumerate(nums):
        comp = target - num
        if comp in seen:
            return [seen[comp], i]
        seen[num] = i
    return []

if __name__ == "__main__":
    lines = sys.stdin.read().strip().splitlines()
    nums = list(map(int, lines[0].split()))
    target = int(lines[1])
    res = solve(nums, target)
    print(f"{res[0]} {res[1]}")`,
      javascript: `const fs = require("fs");

function solve(nums, target) {
  // Return [i, j]
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) return [seen.get(comp), i];
    seen.set(nums[i], i);
  }
  return [];
}

const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const nums = lines[0].trim().split(/\\s+/).map(Number);
const target = Number(lines[1].trim());
const res = solve(nums, target);
console.log(res[0] + " " + res[1]);`,
      java: `import java.util.*;

public class Main {
    public static int[] solve(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int comp = target - nums[i];
            if (seen.containsKey(comp)) {
                return new int[]{seen.get(comp), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] nums = new int[parts.length];
        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);
        int target = Integer.parseInt(sc.nextLine().trim());
        int[] res = solve(nums, target);
        System.out.println(res[0] + " " + res[1]);
    }
}`,
      cpp: `#include <iostream>
#include <sstream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> solve(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int comp = target - nums[i];
        if (seen.count(comp)) return {seen[comp], i};
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    string line;
    getline(cin, line);
    stringstream ss(line);
    vector<int> nums;
    int x;
    while (ss >> x) nums.push_back(x);
    int target;
    cin >> target;
    auto res = solve(nums, target);
    cout << res[0] << " " << res[1] << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "2 7 11 15\n9", expectedOutput: "0 1", isHidden: false, explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "3 2 4\n6", expectedOutput: "1 2", isHidden: false, explanation: "nums[1] + nums[2] = 2 + 4 = 6" },
      { input: "3 3\n6", expectedOutput: "0 1", isHidden: true },
      { input: "-3 4 3 90\n0", expectedOutput: "0 2", isHidden: true },
      { input: "1 5 8 12 20\n28", expectedOutput: "2 4", isHidden: true },
    ],
  },
  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Normal",
    tags: ["Stack", "Strings"],
    description:
      "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, print `true` if the input string is valid, otherwise print `false`.\n\nAn input string is valid if open brackets are closed by the same type of brackets in the correct order.",
    constraints: ["1 <= s.length <= 10^4", "s consists of parentheses only '()[]{}'."],
    hints: [
      "Use a stack to track open brackets.",
      "Whenever a closing bracket appears, check that the top of the stack matches its opening pair.",
    ],
    starterCodeJson: {
      python: `import sys

def is_valid(s: str) -> bool:
    # Write your solution here
    stack = []
    pairs = {")": "(", "}": "{", "]": "["}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0

if __name__ == "__main__":
    s = sys.stdin.read().strip()
    print("true" if is_valid(s) else "false")`,
      javascript: `const fs = require("fs");

function isValid(s) {
  const stack = [];
  const pairs = { ")": "(", "}": "{", "]": "[" };
  for (const ch of s) {
    if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}

const s = fs.readFileSync(0, "utf8").trim();
console.log(isValid(s) ? "true" : "false");`,
      java: `import java.util.*;

public class Main {
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') stack.push(c);
            else {
                if (stack.isEmpty()) return false;
                char top = stack.pop();
                if ((c == ')' && top != '(') || (c == '}' && top != '{') || (c == ']' && top != '['))
                    return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        System.out.println(isValid(s) ? "true" : "false");
    }
}`,
      cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '['))
                return false;
        }
    }
    return st.empty();
}

int main() {
    string s;
    getline(cin, s);
    cout << (isValid(s) ? "true" : "false") << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "()[]{}", expectedOutput: "true", isHidden: false },
      { input: "(]", expectedOutput: "false", isHidden: false },
      { input: "([{}])", expectedOutput: "true", isHidden: true },
      { input: "([)]", expectedOutput: "false", isHidden: true },
      { input: "(((((((", expectedOutput: "false", isHidden: true },
    ],
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Normal",
    tags: ["Arrays", "Greedy", "Sliding Window"],
    description:
      "Given an array `prices` (space-separated integers) where `prices[i]` is the price of a stock on day `i`, maximize your profit by choosing a single day to buy and a future day to sell.\n\nPrint the maximum profit you can achieve. If no profit is possible, print `0`.",
    constraints: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
    hints: ["Track the minimum price seen so far as you scan left to right."],
    starterCodeJson: {
      python: `import sys

def max_profit(prices):
    min_p = float("inf")
    best = 0
    for p in prices:
        min_p = min(min_p, p)
        best = max(best, p - min_p)
    return best

if __name__ == "__main__":
    prices = list(map(int, sys.stdin.read().strip().split()))
    print(max_profit(prices))`,
      javascript: `const fs = require("fs");

function maxProfit(prices) {
  let minP = Infinity;
  let best = 0;
  for (const p of prices) {
    if (p < minP) minP = p;
    if (p - minP > best) best = p - minP;
  }
  return best;
}

const prices = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(maxProfit(prices));`,
      java: `import java.util.*;

public class Main {
    public static int maxProfit(int[] prices) {
        int minP = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            minP = Math.min(minP, p);
            best = Math.max(best, p - minP);
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] prices = new int[parts.length];
        for (int i = 0; i < parts.length; i++) prices[i] = Integer.parseInt(parts[i]);
        System.out.println(maxProfit(prices));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>
using namespace std;

int maxProfit(const vector<int>& prices) {
    int minP = INT_MAX, best = 0;
    for (int p : prices) {
        minP = min(minP, p);
        best = max(best, p - minP);
    }
    return best;
}

int main() {
    vector<int> prices;
    int x;
    while (cin >> x) prices.push_back(x);
    cout << maxProfit(prices) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "7 1 5 3 6 4", expectedOutput: "5", isHidden: false, explanation: "Buy at 1, sell at 6." },
      { input: "7 6 4 3 1", expectedOutput: "0", isHidden: false, explanation: "Prices strictly decrease." },
      { input: "2 4 1", expectedOutput: "2", isHidden: true },
      { input: "1", expectedOutput: "0", isHidden: true },
      { input: "3 8 2 5 10 1", expectedOutput: "8", isHidden: true },
    ],
  },
  {
    slug: "maximum-subarray",
    title: "Maximum Subarray (Kadane's Algorithm)",
    difficulty: "Normal",
    tags: ["Arrays", "Dynamic Programming"],
    description:
      "Given an integer array `nums` (space-separated), find the contiguous subarray (containing at least one number) which has the largest sum and print its sum.",
    constraints: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
    hints: ["At each element, either extend the current subarray or start fresh at the current element."],
    starterCodeJson: {
      python: `import sys

def max_subarray(nums):
    curr = best = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best

if __name__ == "__main__":
    nums = list(map(int, sys.stdin.read().strip().split()))
    print(max_subarray(nums))`,
      javascript: `const fs = require("fs");

function maxSubarray(nums) {
  let curr = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}

const nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(maxSubarray(nums));`,
      java: `import java.util.*;

public class Main {
    public static int maxSubarray(int[] nums) {
        int curr = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            curr = Math.max(nums[i], curr + nums[i]);
            best = Math.max(best, curr);
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] nums = new int[parts.length];
        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);
        System.out.println(maxSubarray(nums));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubarray(const vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    return best;
}

int main() {
    vector<int> nums;
    int x;
    while (cin >> x) nums.push_back(x);
    cout << maxSubarray(nums) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "-2 1 -3 4 -1 2 1 -5 4", expectedOutput: "6", isHidden: false, explanation: "[4, -1, 2, 1] has sum 6." },
      { input: "1", expectedOutput: "1", isHidden: false },
      { input: "5 4 -1 7 8", expectedOutput: "23", isHidden: true },
      { input: "-5 -2 -9 -1", expectedOutput: "-1", isHidden: true },
      { input: "-1 2 3 -4 5", expectedOutput: "6", isHidden: true },
    ],
  },
  {
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "Normal",
    tags: ["Two Pointers", "Strings"],
    description:
      "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, print `true` if it is a palindrome, or `false` otherwise.",
    constraints: ["1 <= s.length <= 2 * 10^5", "s consists only of printable ASCII characters."],
    hints: ["Use left and right pointers, skipping non-alphanumeric characters in O(1) extra space."],
    starterCodeJson: {
      python: `import sys

def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True

if __name__ == "__main__":
    s = sys.stdin.read().rstrip("\\r\\n")
    print("true" if is_palindrome(s) else "false")`,
      javascript: `const fs = require("fs");

function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l] !== clean[r]) return false;
    l++; r--;
  }
  return true;
}

const s = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");
console.log(isPalindrome(s) ? "true" : "false");`,
      java: `import java.util.*;

public class Main {
    public static boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
            l++; r--;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(isPalindrome(s) ? "true" : "false");
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

bool isPalindrome(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return false;
        l++; r--;
    }
    return true;
}

int main() {
    string s;
    getline(cin, s);
    cout << (isPalindrome(s) ? "true" : "false") << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "A man, a plan, a canal: Panama", expectedOutput: "true", isHidden: false },
      { input: "race a car", expectedOutput: "false", isHidden: false },
      { input: " ", expectedOutput: "true", isHidden: true },
      { input: "0P", expectedOutput: "false", isHidden: true },
      { input: "No lemon, no melon!", expectedOutput: "true", isHidden: true },
    ],
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    difficulty: "Normal",
    tags: ["Binary Search", "Arrays"],
    description:
      "Given a sorted array of distinct integers `nums` (line 1) and an integer `target` (line 2), write an `O(log n)` algorithm to search `target` in `nums`. If `target` exists, print its index; otherwise print `-1`.",
    constraints: ["1 <= nums.length <= 10^4", "All elements in nums are unique and sorted ascending."],
    hints: ["Avoid integer overflow when computing `mid = left + (right - left) / 2`."],
    starterCodeJson: {
      python: `import sys

def search(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1

if __name__ == "__main__":
    lines = sys.stdin.read().strip().splitlines()
    nums = list(map(int, lines[0].split()))
    target = int(lines[1])
    print(search(nums, target))`,
      javascript: `const fs = require("fs");

function search(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}

const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const nums = lines[0].trim().split(/\\s+/).map(Number);
const target = Number(lines[1].trim());
console.log(search(nums, target));`,
      java: `import java.util.*;

public class Main {
    public static int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) l = mid + 1;
            else r = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] nums = new int[parts.length];
        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);
        int target = Integer.parseInt(sc.nextLine().trim());
        System.out.println(search(nums, target));
    }
}`,
      cpp: `#include <iostream>
#include <sstream>
#include <vector>
using namespace std;

int search(const vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}

int main() {
    string line;
    getline(cin, line);
    stringstream ss(line);
    vector<int> nums;
    int x;
    while (ss >> x) nums.push_back(x);
    int target;
    cin >> target;
    cout << search(nums, target) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "-1 0 3 5 9 12\n9", expectedOutput: "4", isHidden: false },
      { input: "-1 0 3 5 9 12\n2", expectedOutput: "-1", isHidden: false },
      { input: "5\n5", expectedOutput: "0", isHidden: true },
      { input: "5\n-5", expectedOutput: "-1", isHidden: true },
      { input: "1 3 5 7 9 11\n1", expectedOutput: "0", isHidden: true },
    ],
  },
  {
    slug: "longest-substring-without-repeating",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Intermediate",
    tags: ["Sliding Window", "Hash Maps", "Strings"],
    description:
      "Given a string `s`, find the length of the longest substring without repeating characters.",
    constraints: ["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces."],
    hints: ["Use a sliding window `[left, right]` and store the latest index of each character in a map."],
    starterCodeJson: {
      python: `import sys

def length_of_longest_substring(s: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

if __name__ == "__main__":
    s = sys.stdin.read().rstrip("\\r\\n")
    print(length_of_longest_substring(s))`,
      javascript: `const fs = require("fs");

function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) {
      left = last.get(ch) + 1;
    }
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

const s = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");
console.log(lengthOfLongestSubstring(s));`,
      java: `import java.util.*;

public class Main {
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;
            last.put(c, r);
            best = Math.max(best, r - left + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(lengthOfLongestSubstring(s));
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    unordered_map<char, int> last;
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        char c = s[r];
        if (last.count(c) && last[c] >= left) left = last[c] + 1;
        last[c] = r;
        best = max(best, r - left + 1);
    }
    return best;
}

int main() {
    string s;
    getline(cin, s);
    cout << lengthOfLongestSubstring(s) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "abcabcbb", expectedOutput: "3", isHidden: false, explanation: "Longest is 'abc'." },
      { input: "bbbbb", expectedOutput: "1", isHidden: false },
      { input: "pwwkew", expectedOutput: "3", isHidden: true },
      { input: "dvdf", expectedOutput: "3", isHidden: true },
      { input: "abba", expectedOutput: "2", isHidden: true },
    ],
  },
  {
    slug: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "Intermediate",
    tags: ["Two Pointers", "Greedy"],
    description:
      "Given an integer array `height` of length `n` (space-separated), find two lines that together with the x-axis form a container such that the container holds the most water. Print the maximum amount of water.",
    constraints: ["2 <= n <= 10^5", "0 <= height[i] <= 10^4"],
    hints: ["Start with pointers at 0 and n-1. Always advance the shorter line inward."],
    starterCodeJson: {
      python: `import sys

def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best

if __name__ == "__main__":
    height = list(map(int, sys.stdin.read().strip().split()))
    print(max_area(height))`,
      javascript: `const fs = require("fs");

function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}

const height = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(maxArea(height));`,
      java: `import java.util.*;

public class Main {
    public static int maxArea(int[] h) {
        int l = 0, r = h.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
            if (h[l] < h[r]) l++;
            else r--;
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] h = new int[parts.length];
        for (int i = 0; i < parts.length; i++) h[i] = Integer.parseInt(parts[i]);
        System.out.println(maxArea(h));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++;
        else r--;
    }
    return best;
}

int main() {
    vector<int> h;
    int x;
    while (cin >> x) h.push_back(x);
    cout << maxArea(h) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "1 8 6 2 5 4 8 3 7", expectedOutput: "49", isHidden: false },
      { input: "1 1", expectedOutput: "1", isHidden: false },
      { input: "4 3 2 1 4", expectedOutput: "16", isHidden: true },
      { input: "1 2 1", expectedOutput: "2", isHidden: true },
      { input: "2 3 10 5 7 8 9", expectedOutput: "36", isHidden: true },
    ],
  },
  {
    slug: "coin-change",
    title: "Coin Change",
    difficulty: "Intermediate",
    tags: ["Dynamic Programming", "BFS"],
    description:
      "You are given coin denominations `coins` (line 1, space-separated) and an integer `amount` (line 2).\n\nPrint the fewest number of coins needed to make up that amount. If that amount cannot be made up by any combination of coins, print `-1`.",
    constraints: ["1 <= coins.length <= 12", "1 <= coins[i] <= 2^31 - 1", "0 <= amount <= 10^4"],
    hints: ["Bottom-up DP: `dp[a] = min(dp[a], dp[a - c] + 1)` for each coin `c`."],
    starterCodeJson: {
      python: `import sys

def coin_change(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] <= amount else -1

if __name__ == "__main__":
    lines = sys.stdin.read().strip().splitlines()
    coins = list(map(int, lines[0].split()))
    amount = int(lines[1])
    print(coin_change(coins, amount))`,
      javascript: `const fs = require("fs");

function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}

const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const coins = lines[0].trim().split(/\\s+/).map(Number);
const amount = Number(lines[1].trim());
console.log(coinChange(coins, amount));`,
      java: `import java.util.*;

public class Main {
    public static int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] coins = new int[parts.length];
        for (int i = 0; i < parts.length; i++) coins[i] = Integer.parseInt(parts[i]);
        int amount = Integer.parseInt(sc.nextLine().trim());
        System.out.println(coinChange(coins, amount));
    }
}`,
      cpp: `#include <iostream>
#include <sstream>
#include <vector>
#include <algorithm>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

int main() {
    string line;
    getline(cin, line);
    stringstream ss(line);
    vector<int> coins;
    int x;
    while (ss >> x) coins.push_back(x);
    int amount;
    cin >> amount;
    cout << coinChange(coins, amount) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "1 2 5\n11", expectedOutput: "3", isHidden: false, explanation: "11 = 5 + 5 + 1" },
      { input: "2\n3", expectedOutput: "-1", isHidden: false },
      { input: "1\n0", expectedOutput: "0", isHidden: true },
      { input: "1 3 4\n6", expectedOutput: "2", isHidden: true, explanation: "Greedy picks 4+1+1 (3), optimal is 3+3 (2)." },
      { input: "2 5 10 1\n27", expectedOutput: "4", isHidden: true },
    ],
  },
  {
    slug: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Intermediate",
    tags: ["Graphs", "DFS", "BFS"],
    description:
      "Given an `R x C` 2D binary grid where `'1'` represents land and `'0'` represents water, print the number of islands.\n\nInput line 1: `R C`. Next `R` lines: a string of length `C` made of `0` and `1`.",
    constraints: ["1 <= R, C <= 300", "grid[i][j] is '0' or '1'."],
    hints: ["Run DFS/BFS whenever you encounter an unvisited '1' and sink connected '1's to '0'."],
    starterCodeJson: {
      python: `import sys
from collections import deque

def num_islands(grid):
    R, C = len(grid), len(grid[0])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                q = deque([(r, c)])
                grid[r][c] = "0"
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == "1":
                            grid[nr][nc] = "0"
                            q.append((nr, nc))
    return count

if __name__ == "__main__":
    lines = sys.stdin.read().strip().splitlines()
    R, C = map(int, lines[0].split())
    grid = [list(lines[i + 1].strip()) for i in range(R)]
    print(num_islands(grid))`,
      javascript: `const fs = require("fs");

function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === "1") {
        count++;
        const q = [[r, c]];
        grid[r][c] = "0";
        while (q.length) {
          const [cr, cc] = q.shift();
          for (const [dr, dc] of dirs) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === "1") {
              grid[nr][nc] = "0";
              q.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return count;
}

const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const [R] = lines[0].split(/\\s+/).map(Number);
const grid = lines.slice(1, 1 + R).map(row => row.trim().split(""));
console.log(numIslands(grid));`,
      java: `import java.util.*;

public class Main {
    public static int numIslands(char[][] g) {
        int R = g.length, C = g[0].length, count = 0;
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        for (int r = 0; r < R; r++) {
            for (int c = 0; c < C; c++) {
                if (g[r][c] == '1') {
                    count++;
                    Deque<int[]> q = new ArrayDeque<>();
                    q.offer(new int[]{r, c});
                    g[r][c] = '0';
                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        for (int[] d : dirs) {
                            int nr = cur[0] + d[0], nc = cur[1] + d[1];
                            if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '1') {
                                g[nr][nc] = '0';
                                q.offer(new int[]{nr, nc});
                            }
                        }
                    }
                }
            }
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int R = sc.nextInt(), C = sc.nextInt();
        char[][] g = new char[R][C];
        for (int i = 0; i < R; i++) g[i] = sc.next().toCharArray();
        System.out.println(numIslands(g));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <queue>
#include <string>
using namespace std;

int numIslands(vector<string>& g) {
    int R = g.size(), C = g[0].size(), count = 0;
    int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) {
            if (g[r][c] == '1') {
                count++;
                queue<pair<int,int>> q;
                q.push({r, c});
                g[r][c] = '0';
                while (!q.empty()) {
                    auto [cr, cc] = q.front(); q.pop();
                    for (int k = 0; k < 4; k++) {
                        int nr = cr + dr[k], nc = cc + dc[k];
                        if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '1') {
                            g[nr][nc] = '0';
                            q.push({nr, nc});
                        }
                    }
                }
            }
        }
    }
    return count;
}

int main() {
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (int i = 0; i < R; i++) cin >> g[i];
    cout << numIslands(g) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "4 5\n11110\n11010\n11000\n00000", expectedOutput: "1", isHidden: false },
      { input: "4 5\n11000\n11000\n00100\n00011", expectedOutput: "3", isHidden: false },
      { input: "1 1\n0", expectedOutput: "0", isHidden: true },
      { input: "1 1\n1", expectedOutput: "1", isHidden: true },
      { input: "3 3\n101\n010\n101", expectedOutput: "5", isHidden: true },
    ],
  },
  {
    slug: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Intermediate",
    tags: ["Sorting", "Arrays", "Intervals"],
    description:
      "Given `N` intervals (line 1: `N`, followed by `N` lines of `start end`), merge all overlapping intervals and print the resulting non-overlapping intervals sorted by start time, one per line as `start end`.",
    constraints: ["1 <= N <= 10^4", "0 <= start <= end <= 10^4"],
    hints: ["Sort intervals by `start` ascending, then merge whenever `next.start <= current.end`."],
    starterCodeJson: {
      python: `import sys

def merge_intervals(intervals):
    intervals.sort()
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged

if __name__ == "__main__":
    lines = sys.stdin.read().strip().splitlines()
    n = int(lines[0])
    intervals = [list(map(int, lines[i + 1].split())) for i in range(n)]
    for s, e in merge_intervals(intervals):
        print(f"{s} {e}")`,
      javascript: `const fs = require("fs");

function mergeIntervals(intervals) {
  intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    const last = merged[merged.length - 1];
    if (s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  return merged;
}

const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const n = Number(lines[0]);
const intervals = lines.slice(1, 1 + n).map(l => l.trim().split(/\\s+/).map(Number));
console.log(mergeIntervals(intervals).map(x => x.join(" ")).join("\\n"));`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            intervals[i][0] = sc.nextInt();
            intervals[i][1] = sc.nextInt();
        }
        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        List<int[]> merged = new ArrayList<>();
        merged.add(intervals[0]);
        for (int i = 1; i < n; i++) {
            int[] last = merged.get(merged.size() - 1);
            if (intervals[i][0] <= last[1]) last[1] = Math.max(last[1], intervals[i][1]);
            else merged.add(intervals[i]);
        }
        for (int[] iv : merged) System.out.println(iv[0] + " " + iv[1]);
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<pair<int,int>> iv(n);
    for (int i = 0; i < n; i++) cin >> iv[i].first >> iv[i].second;
    sort(iv.begin(), iv.end());
    vector<pair<int,int>> merged = {iv[0]};
    for (int i = 1; i < n; i++) {
        if (iv[i].first <= merged.back().second)
            merged.back().second = max(merged.back().second, iv[i].second);
        else
            merged.push_back(iv[i]);
    }
    for (auto& p : merged) cout << p.first << " " << p.second << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "4\n1 3\n2 6\n8 10\n15 18", expectedOutput: "1 6\n8 10\n15 18", isHidden: false },
      { input: "2\n1 4\n4 5", expectedOutput: "1 5", isHidden: false },
      { input: "3\n6 8\n1 9\n2 4", expectedOutput: "1 9", isHidden: true },
      { input: "1\n0 0", expectedOutput: "0 0", isHidden: true },
      { input: "3\n1 2\n3 4\n5 6", expectedOutput: "1 2\n3 4\n5 6", isHidden: true },
    ],
  },
  {
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    tags: ["Two Pointers", "Stack", "Dynamic Programming"],
    description:
      "Given `n` non-negative integers representing an elevation map where the width of each bar is `1` (space-separated on line 1), compute how much water it can trap after raining.",
    constraints: ["1 <= n <= 2 * 10^4", "0 <= height[i] <= 10^5", "Target: O(n) time, O(1) space."],
    hints: [
      "Water above index i is `min(maxLeft[i], maxRight[i]) - height[i]`.",
      "Two pointers from both ends can maintain `leftMax` and `rightMax` in O(1) space.",
    ],
    starterCodeJson: {
      python: `import sys

def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water

if __name__ == "__main__":
    height = list(map(int, sys.stdin.read().strip().split()))
    print(trap(height))`,
      javascript: `const fs = require("fs");

function trap(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}

const height = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(trap(height));`,
      java: `import java.util.*;

public class Main {
    public static int trap(int[] h) {
        int l = 0, r = h.length - 1, lMax = 0, rMax = 0, water = 0;
        while (l < r) {
            if (h[l] < h[r]) {
                lMax = Math.max(lMax, h[l]);
                water += lMax - h[l];
                l++;
            } else {
                rMax = Math.max(rMax, h[r]);
                water += rMax - h[r];
                r--;
            }
        }
        return water;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] h = new int[parts.length];
        for (int i = 0; i < parts.length; i++) h[i] = Integer.parseInt(parts[i]);
        System.out.println(trap(h));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, lMax = 0, rMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            lMax = max(lMax, h[l]);
            water += lMax - h[l];
            l++;
        } else {
            rMax = max(rMax, h[r]);
            water += rMax - h[r];
            r--;
        }
    }
    return water;
}

int main() {
    vector<int> h;
    int x;
    while (cin >> x) h.push_back(x);
    cout << trap(h) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "0 1 0 2 1 0 1 3 2 1 2 1", expectedOutput: "6", isHidden: false },
      { input: "4 2 0 3 2 5", expectedOutput: "9", isHidden: false },
      { input: "3 0 2 0 4", expectedOutput: "7", isHidden: true },
      { input: "1 2 3 4 5", expectedOutput: "0", isHidden: true },
      { input: "5 4 1 2", expectedOutput: "1", isHidden: true },
    ],
  },
  {
    slug: "edit-distance",
    title: "Edit Distance (Levenshtein)",
    difficulty: "Hard",
    tags: ["Dynamic Programming", "Strings"],
    description:
      "Given two strings `word1` (line 1) and `word2` (line 2), return the minimum number of operations required to convert `word1` to `word2`.\n\nYou have three operations permitted on a word: Insert a character, Delete a character, or Replace a character.",
    constraints: ["0 <= word1.length, word2.length <= 500", "word1 and word2 consist of lowercase English letters."],
    hints: ["Define `dp[i][j]` as the min edit distance between `word1[:i]` and `word2[:j]`."],
    starterCodeJson: {
      python: `import sys

def min_distance(w1: str, w2: str) -> int:
    m, n = len(w1), len(w2)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        prev = dp[0]
        dp[0] = i
        for j in range(1, n + 1):
            temp = dp[j]
            if w1[i - 1] == w2[j - 1]:
                dp[j] = prev
            else:
                dp[j] = 1 + min(prev, dp[j], dp[j - 1])
            prev = temp
    return dp[n]

if __name__ == "__main__":
    lines = sys.stdin.read().splitlines()
    w1 = lines[0] if len(lines) > 0 else ""
    w2 = lines[1] if len(lines) > 1 else ""
    print(min_distance(w1, w2))`,
      javascript: `const fs = require("fs");

function minDistance(w1, w2) {
  const m = w1.length, n = w2.length;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (w1[i - 1] === w2[j - 1]) dp[j] = prev;
      else dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

const lines = fs.readFileSync(0, "utf8").split(/\\r?\\n/);
console.log(minDistance(lines[0] || "", lines[1] || ""));`,
      java: `import java.util.*;

public class Main {
    public static int minDistance(String w1, String w2) {
        int m = w1.length(), n = w2.length();
        int[] dp = new int[n + 1];
        for (int j = 0; j <= n; j++) dp[j] = j;
        for (int i = 1; i <= m; i++) {
            int prev = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (w1.charAt(i - 1) == w2.charAt(j - 1)) dp[j] = prev;
                else dp[j] = 1 + Math.min(prev, Math.min(dp[j], dp[j - 1]));
                prev = temp;
            }
        }
        return dp[n];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String w1 = sc.hasNextLine() ? sc.nextLine() : "";
        String w2 = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(minDistance(w1, w2));
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int minDistance(const string& w1, const string& w2) {
    int m = w1.size(), n = w2.size();
    vector<int> dp(n + 1);
    for (int j = 0; j <= n; j++) dp[j] = j;
    for (int i = 1; i <= m; i++) {
        int prev = dp[0];
        dp[0] = i;
        for (int j = 1; j <= n; j++) {
            int temp = dp[j];
            if (w1[i - 1] == w2[j - 1]) dp[j] = prev;
            else dp[j] = 1 + min({prev, dp[j], dp[j - 1]});
            prev = temp;
        }
    }
    return dp[n];
}

int main() {
    string w1, w2;
    getline(cin, w1);
    getline(cin, w2);
    cout << minDistance(w1, w2) << "\\n";
    return 0;
}`,
    },
    testCasesJson: [
      { input: "horse\nros", expectedOutput: "3", isHidden: false },
      { input: "intention\nexecution", expectedOutput: "5", isHidden: false },
      { input: "abc\nabc", expectedOutput: "0", isHidden: true },
      { input: "plasma\naltruism", expectedOutput: "6", isHidden: true },
      { input: "sunday\nsaturday", expectedOutput: "3", isHidden: true },
    ],
  },
];
