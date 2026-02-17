'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { VscCode, VscPlay, VscCheck, VscClose, VscChevronRight, VscChevronLeft, VscSearch, VscFilter, VscTerminal, VscSend, VscLightbulb, VscArrowLeft, VscDebug, VscBook, VscGraph, VscCircleFilled } from 'react-icons/vsc'
import { FiTarget, FiMessageSquare, FiX } from 'react-icons/fi'
import { HiOutlineFire, HiOutlineAcademicCap } from 'react-icons/hi'
import { BiCodeAlt } from 'react-icons/bi'

// ─── Constants ────────────────────────────────────────────────────────────────

const AGENT_ID = '6993bf71fe1481a7fd44a7fb'

const DIFFICULTY_COLORS: Record<string, { bg: string; text: string }> = {
  Easy: { bg: 'bg-[hsl(80,76%,53%)]', text: 'text-[hsl(70,10%,8%)]' },
  Medium: { bg: 'bg-[hsl(35,100%,50%)]', text: 'text-[hsl(70,10%,8%)]' },
  Hard: { bg: 'bg-[hsl(338,95%,56%)]', text: 'text-white' },
}

const ALL_TOPICS = [
  'Arrays', 'Strings', 'Hash Table', 'Linked List', 'Math',
  'Two Pointers', 'Stack', 'Binary Search', 'Trees', 'Dynamic Programming',
  'Sliding Window', 'Greedy', 'Sorting', 'Divide and Conquer', 'Heap',
  'Backtracking', 'Regex',
]

// ─── Types ────────────────────────────────────────────────────────────────────

interface Problem {
  id: number
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  topics: string[]
  acceptance: number
  description: string
  examples: { input: string; output: string; explanation?: string }[]
  constraints: string[]
  starterCode: Record<string, string>
  testCases: { input: string; expectedOutput: string }[]
  solved: boolean
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  hintLevel?: string
  concepts?: string[]
  timestamp: Date
}

interface Submission {
  id: number
  status: 'Accepted' | 'Wrong Answer' | 'Runtime Error'
  language: string
  timestamp: Date
  passedTests: number
  totalTests: number
}

interface TestResult {
  input: string
  expectedOutput: string
  actualOutput: string
  passed: boolean
  time: number
}

// ─── Problem Data ─────────────────────────────────────────────────────────────

const PROBLEMS: Problem[] = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Table'],
    acceptance: 49.3,
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
      { input: 'nums = [3,3], target = 6', output: '[0,1]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Only one valid answer exists.'],
    starterCode: {
      Python: 'class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        pass',
      JavaScript: 'var twoSum = function(nums, target) {\n    \n};',
      Java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' },
      { input: '[3,3], 6', expectedOutput: '[0,1]' },
    ],
    solved: false,
  },
  {
    id: 2,
    title: 'Reverse String',
    difficulty: 'Easy',
    topics: ['Strings', 'Two Pointers'],
    acceptance: 75.2,
    description: 'Write a function that reverses a string. The input string is given as an array of characters `s`.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.',
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    constraints: ['1 <= s.length <= 10^5', 's[i] is a printable ascii character.'],
    starterCode: {
      Python: 'class Solution:\n    def reverseString(self, s: list[str]) -> None:\n        pass',
      JavaScript: 'var reverseString = function(s) {\n    \n};',
      Java: 'class Solution {\n    public void reverseString(char[] s) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    void reverseString(vector<char>& s) {\n        \n    }\n};',
    },
    testCases: [
      { input: '["h","e","l","l","o"]', expectedOutput: '["o","l","l","e","h"]' },
      { input: '["H","a","n","n","a","h"]', expectedOutput: '["h","a","n","n","a","H"]' },
    ],
    solved: false,
  },
  {
    id: 3,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topics: ['Strings', 'Stack'],
    acceptance: 40.5,
    description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only \'()[]{}\''],
    starterCode: {
      Python: 'class Solution:\n    def isValid(self, s: str) -> bool:\n        pass',
      JavaScript: 'var isValid = function(s) {\n    \n};',
      Java: 'class Solution {\n    public boolean isValid(String s) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};',
    },
    testCases: [
      { input: '"()"', expectedOutput: 'true' },
      { input: '"()[]{}"', expectedOutput: 'true' },
      { input: '"(]"', expectedOutput: 'false' },
    ],
    solved: false,
  },
  {
    id: 4,
    title: 'Palindrome Number',
    difficulty: 'Easy',
    topics: ['Math'],
    acceptance: 52.8,
    description: 'Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward.',
    examples: [
      { input: 'x = 121', output: 'true', explanation: '121 reads as 121 from left to right and from right to left.' },
      { input: 'x = -121', output: 'false', explanation: 'From left to right, it reads -121. From right to left it becomes 121-. Therefore it is not a palindrome.' },
      { input: 'x = 10', output: 'false', explanation: 'Reads 01 from right to left. Therefore it is not a palindrome.' },
    ],
    constraints: ['-2^31 <= x <= 2^31 - 1'],
    starterCode: {
      Python: 'class Solution:\n    def isPalindrome(self, x: int) -> bool:\n        pass',
      JavaScript: 'var isPalindrome = function(x) {\n    \n};',
      Java: 'class Solution {\n    public boolean isPalindrome(int x) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    bool isPalindrome(int x) {\n        \n    }\n};',
    },
    testCases: [
      { input: '121', expectedOutput: 'true' },
      { input: '-121', expectedOutput: 'false' },
      { input: '10', expectedOutput: 'false' },
    ],
    solved: false,
  },
  {
    id: 5,
    title: 'FizzBuzz',
    difficulty: 'Easy',
    topics: ['Math', 'Strings'],
    acceptance: 68.4,
    description: 'Given an integer `n`, return a string array `answer` (1-indexed) where:\n\n- `answer[i] == "FizzBuzz"` if `i` is divisible by 3 and 5.\n- `answer[i] == "Fizz"` if `i` is divisible by 3.\n- `answer[i] == "Buzz"` if `i` is divisible by 5.\n- `answer[i] == i` (as a string) if none of the above conditions are true.',
    examples: [
      { input: 'n = 3', output: '["1","2","Fizz"]' },
      { input: 'n = 5', output: '["1","2","Fizz","4","Buzz"]' },
      { input: 'n = 15', output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' },
    ],
    constraints: ['1 <= n <= 10^4'],
    starterCode: {
      Python: 'class Solution:\n    def fizzBuzz(self, n: int) -> list[str]:\n        pass',
      JavaScript: 'var fizzBuzz = function(n) {\n    \n};',
      Java: 'class Solution {\n    public List<String> fizzBuzz(int n) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    vector<string> fizzBuzz(int n) {\n        \n    }\n};',
    },
    testCases: [
      { input: '3', expectedOutput: '["1","2","Fizz"]' },
      { input: '5', expectedOutput: '["1","2","Fizz","4","Buzz"]' },
    ],
    solved: false,
  },
  {
    id: 6,
    title: 'Maximum Subarray',
    difficulty: 'Easy',
    topics: ['Arrays', 'Dynamic Programming', 'Divide and Conquer'],
    acceptance: 50.1,
    description: 'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum 6.' },
      { input: 'nums = [1]', output: '1', explanation: 'The subarray [1] has the largest sum 1.' },
      { input: 'nums = [5,4,-1,7,8]', output: '23', explanation: 'The subarray [5,4,-1,7,8] has the largest sum 23.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    starterCode: {
      Python: 'class Solution:\n    def maxSubArray(self, nums: list[int]) -> int:\n        pass',
      JavaScript: 'var maxSubArray = function(nums) {\n    \n};',
      Java: 'class Solution {\n    public int maxSubArray(int[] nums) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
      { input: '[1]', expectedOutput: '1' },
      { input: '[5,4,-1,7,8]', expectedOutput: '23' },
    ],
    solved: false,
  },
  {
    id: 7,
    title: 'Add Two Numbers',
    difficulty: 'Medium',
    topics: ['Linked List', 'Math'],
    acceptance: 39.7,
    description: 'You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.\n\nYou may assume the two numbers do not contain any leading zero, except the number 0 itself.',
    examples: [
      { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]', explanation: '342 + 465 = 807.' },
      { input: 'l1 = [0], l2 = [0]', output: '[0]' },
      { input: 'l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]', output: '[8,9,9,9,0,0,0,1]' },
    ],
    constraints: ['The number of nodes in each linked list is in the range [1, 100].', '0 <= Node.val <= 9', 'It is guaranteed that the list represents a number that does not have leading zeros.'],
    starterCode: {
      Python: '# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def addTwoNumbers(self, l1: ListNode, l2: ListNode) -> ListNode:\n        pass',
      JavaScript: '/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\nvar addTwoNumbers = function(l1, l2) {\n    \n};',
      Java: '/**\n * Definition for singly-linked list.\n * public class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\nclass Solution {\n    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {\n        \n    }\n}',
      'C++': '/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\nclass Solution {\npublic:\n    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[2,4,3], [5,6,4]', expectedOutput: '[7,0,8]' },
      { input: '[0], [0]', expectedOutput: '[0]' },
    ],
    solved: false,
  },
  {
    id: 8,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    topics: ['Strings', 'Sliding Window', 'Hash Table'],
    acceptance: 33.8,
    description: 'Given a string `s`, find the length of the longest substring without repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke", with the length of 3.' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    starterCode: {
      Python: 'class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        pass',
      JavaScript: 'var lengthOfLongestSubstring = function(s) {\n    \n};',
      Java: 'class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        \n    }\n};',
    },
    testCases: [
      { input: '"abcabcbb"', expectedOutput: '3' },
      { input: '"bbbbb"', expectedOutput: '1' },
      { input: '"pwwkew"', expectedOutput: '3' },
    ],
    solved: false,
  },
  {
    id: 9,
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topics: ['Arrays', 'Two Pointers', 'Greedy'],
    acceptance: 54.3,
    description: 'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `ith` line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.',
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'The max area of water is between index 1 and index 8.' },
      { input: 'height = [1,1]', output: '1' },
    ],
    constraints: ['n == height.length', '2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    starterCode: {
      Python: 'class Solution:\n    def maxArea(self, height: list[int]) -> int:\n        pass',
      JavaScript: 'var maxArea = function(height) {\n    \n};',
      Java: 'class Solution {\n    public int maxArea(int[] height) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', expectedOutput: '49' },
      { input: '[1,1]', expectedOutput: '1' },
    ],
    solved: false,
  },
  {
    id: 10,
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topics: ['Arrays', 'Hash Table', 'Strings', 'Sorting'],
    acceptance: 66.2,
    description: 'Given an array of strings `strs`, group the anagrams together. You can return the answer in any order.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'strs[i] consists of lowercase English letters.'],
    starterCode: {
      Python: 'class Solution:\n    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:\n        pass',
      JavaScript: 'var groupAnagrams = function(strs) {\n    \n};',
      Java: 'class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        \n    }\n};',
    },
    testCases: [
      { input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: '[""]', expectedOutput: '[[""]]' },
    ],
    solved: false,
  },
  {
    id: 11,
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    topics: ['Trees', 'Binary Search'],
    acceptance: 63.1,
    description: 'Given the `root` of a binary tree, return the level order traversal of its nodes\' values. (i.e., from left to right, level by level).',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 2000].', '-1000 <= Node.val <= 1000'],
    starterCode: {
      Python: '# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def levelOrder(self, root: TreeNode) -> list[list[int]]:\n        pass',
      JavaScript: '/**\n * Definition for a binary tree node.\n * function TreeNode(val, left, right) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.left = (left===undefined ? null : left)\n *     this.right = (right===undefined ? null : right)\n * }\n */\nvar levelOrder = function(root) {\n    \n};',
      Java: '/**\n * Definition for a binary tree node.\n * public class TreeNode {\n *     int val;\n *     TreeNode left;\n *     TreeNode right;\n *     TreeNode() {}\n *     TreeNode(int val) { this.val = val; }\n *     TreeNode(int val, TreeNode left, TreeNode right) {\n *         this.val = val;\n *         this.left = left;\n *         this.right = right;\n *     }\n * }\n */\nclass Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        \n    }\n}',
      'C++': '/**\n * Definition for a binary tree node.\n * struct TreeNode {\n *     int val;\n *     TreeNode *left;\n *     TreeNode *right;\n *     TreeNode() : val(0), left(nullptr), right(nullptr) {}\n *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}\n * };\n */\nclass Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expectedOutput: '[[3],[9,20],[15,7]]' },
      { input: '[1]', expectedOutput: '[[1]]' },
    ],
    solved: false,
  },
  {
    id: 12,
    title: '3Sum',
    difficulty: 'Medium',
    topics: ['Arrays', 'Two Pointers', 'Sorting'],
    acceptance: 32.4,
    description: 'Given an integer array `nums`, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.\n\nNotice that the solution set must not contain duplicate triplets.',
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'The distinct triplets are [-1,0,1] and [-1,-1,2].' },
      { input: 'nums = [0,1,1]', output: '[]', explanation: 'The only possible triplet does not sum up to 0.' },
      { input: 'nums = [0,0,0]', output: '[[0,0,0]]', explanation: 'The only possible triplet sums up to 0.' },
    ],
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    starterCode: {
      Python: 'class Solution:\n    def threeSum(self, nums: list[int]) -> list[list[int]]:\n        pass',
      JavaScript: 'var threeSum = function(nums) {\n    \n};',
      Java: 'class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[-1,0,1,2,-1,-4]', expectedOutput: '[[-1,-1,2],[-1,0,1]]' },
      { input: '[0,1,1]', expectedOutput: '[]' },
      { input: '[0,0,0]', expectedOutput: '[[0,0,0]]' },
    ],
    solved: false,
  },
  {
    id: 13,
    title: 'Merge K Sorted Lists',
    difficulty: 'Hard',
    topics: ['Linked List', 'Divide and Conquer', 'Heap'],
    acceptance: 48.9,
    description: 'You are given an array of `k` linked-lists `lists`, each linked-list is sorted in ascending order.\n\nMerge all the linked-lists into one sorted linked-list and return it.',
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' },
      { input: 'lists = [[]]', output: '[]' },
    ],
    constraints: ['k == lists.length', '0 <= k <= 10^4', '0 <= lists[i].length <= 500', '-10^4 <= lists[i][j] <= 10^4', 'lists[i] is sorted in ascending order.', 'The sum of lists[i].length will not exceed 10^4.'],
    starterCode: {
      Python: '# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def mergeKLists(self, lists: list[ListNode]) -> ListNode:\n        pass',
      JavaScript: '/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\nvar mergeKLists = function(lists) {\n    \n};',
      Java: '/**\n * Definition for singly-linked list.\n * public class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\nclass Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        \n    }\n}',
      'C++': '/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\nclass Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' },
      { input: '[]', expectedOutput: '[]' },
    ],
    solved: false,
  },
  {
    id: 14,
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topics: ['Arrays', 'Two Pointers', 'Dynamic Programming', 'Stack'],
    acceptance: 58.7,
    description: 'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'The elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped.' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    starterCode: {
      Python: 'class Solution:\n    def trap(self, height: list[int]) -> int:\n        pass',
      JavaScript: 'var trap = function(height) {\n    \n};',
      Java: 'class Solution {\n    public int trap(int[] height) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    int trap(vector<int>& height) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expectedOutput: '6' },
      { input: '[4,2,0,3,2,5]', expectedOutput: '9' },
    ],
    solved: false,
  },
  {
    id: 15,
    title: 'Regular Expression Matching',
    difficulty: 'Hard',
    topics: ['Strings', 'Dynamic Programming', 'Backtracking', 'Regex'],
    acceptance: 28.1,
    description: 'Given an input string `s` and a pattern `p`, implement regular expression matching with support for `.` and `*` where:\n\n- `.` Matches any single character.\n- `*` Matches zero or more of the preceding element.\n\nThe matching should cover the entire input string (not partial).',
    examples: [
      { input: 's = "aa", p = "a"', output: 'false', explanation: '"a" does not match the entire string "aa".' },
      { input: 's = "aa", p = "a*"', output: 'true', explanation: '"*" means zero or more of the preceding element, "a". Therefore, by repeating "a" once, it becomes "aa".' },
      { input: 's = "ab", p = ".*"', output: 'true', explanation: '".*" means "zero or more (*) of any character (.)".' },
    ],
    constraints: ['1 <= s.length <= 20', '1 <= p.length <= 20', 's contains only lowercase English letters.', 'p contains only lowercase English letters, ".", and "*".', 'It is guaranteed for each appearance of the character "*", there will be a previous valid character to match.'],
    starterCode: {
      Python: 'class Solution:\n    def isMatch(self, s: str, p: str) -> bool:\n        pass',
      JavaScript: 'var isMatch = function(s, p) {\n    \n};',
      Java: 'class Solution {\n    public boolean isMatch(String s, String p) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    bool isMatch(string s, string p) {\n        \n    }\n};',
    },
    testCases: [
      { input: '"aa", "a"', expectedOutput: 'false' },
      { input: '"aa", "a*"', expectedOutput: 'true' },
      { input: '"ab", ".*"', expectedOutput: 'true' },
    ],
    solved: false,
  },
  {
    id: 16,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Hard',
    topics: ['Arrays', 'Binary Search', 'Divide and Conquer'],
    acceptance: 36.1,
    description: 'Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be `O(log (m+n))`.',
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000', explanation: 'merged array = [1,2,3] and median is 2.' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.50000', explanation: 'merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.' },
    ],
    constraints: ['nums1.length == m', 'nums2.length == n', '0 <= m <= 1000', '0 <= n <= 1000', '1 <= m + n <= 2000', '-10^6 <= nums1[i], nums2[i] <= 10^6'],
    starterCode: {
      Python: 'class Solution:\n    def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:\n        pass',
      JavaScript: 'var findMedianSortedArrays = function(nums1, nums2) {\n    \n};',
      Java: 'class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        \n    }\n}',
      'C++': 'class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[1,3], [2]', expectedOutput: '2.00000' },
      { input: '[1,2], [3,4]', expectedOutput: '2.50000' },
    ],
    solved: false,
  },
]

// ─── Markdown Renderer ───────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{formatInline(line.slice(4))}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{formatInline(line.slice(3))}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{formatInline(line.slice(2))}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (line.startsWith('```')) return null
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="bg-muted px-1 py-0.5 text-[hsl(80,80%,50%)] font-mono text-xs">{part.slice(1, -1)}</code>
    }
    return part
  })
}

// ─── Progress Ring Component ──────────────────────────────────────────────────

function ProgressRing({ progress, size = 64, strokeWidth = 4, color = 'hsl(80, 76%, 53%)' }: { progress: number; size?: number; strokeWidth?: number; color?: string }) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (progress / 100) * circumference
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(70, 8%, 22%)" strokeWidth={strokeWidth} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="butt" className="transition-all duration-500" />
    </svg>
  )
}

// ─── Difficulty Badge ─────────────────────────────────────────────────────────

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const colors = DIFFICULTY_COLORS[difficulty] || DIFFICULTY_COLORS.Easy
  return (
    <span className={`${colors.bg} ${colors.text} px-2 py-0.5 text-xs font-bold uppercase tracking-wide`}>
      {difficulty}
    </span>
  )
}

// ─── Topic Tag ────────────────────────────────────────────────────────────────

function TopicTag({ topic }: { topic: string }) {
  return (
    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 text-xs border border-border">
      {topic}
    </span>
  )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, children }: { icon: React.ReactNode; label: string; value: string | number; children?: React.ReactNode }) {
  return (
    <div className="bg-card border border-border p-4 flex items-center gap-4">
      <div className="text-primary text-2xl flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-muted-foreground text-xs uppercase tracking-wide mb-1">{label}</div>
        <div className="text-foreground text-xl font-bold">{value}</div>
        {children}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Page() {
  // ── View State ──
  const [currentView, setCurrentView] = useState<'dashboard' | 'workspace'>('dashboard')
  const [selectedProblemId, setSelectedProblemId] = useState<number | null>(null)

  // ── Problem State ──
  const [problems, setProblems] = useState<Problem[]>(PROBLEMS)
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // ── Dashboard Filters ──
  const [searchQuery, setSearchQuery] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState<Set<string>>(new Set())
  const [topicFilter, setTopicFilter] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // ── Workspace State ──
  const [selectedLanguage, setSelectedLanguage] = useState('Python')
  const [userCode, setUserCode] = useState('')
  const [outputTab, setOutputTab] = useState<'output' | 'testcases'>('testcases')
  const [descriptionTab, setDescriptionTab] = useState<'description' | 'submissions'>('description')
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [outputText, setOutputText] = useState('')
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [showSuccess, setShowSuccess] = useState(false)

  // ── Chat State ──
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const sessionIdRef = useRef(`session_${Date.now()}`)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ── Streak State ──
  const [streak, setStreak] = useState(0)

  // ── Persistence ──
  useEffect(() => {
    try {
      const savedSolved = localStorage.getItem('codearena_solved')
      if (savedSolved) {
        const solvedIds: number[] = JSON.parse(savedSolved)
        if (Array.isArray(solvedIds)) {
          setProblems(prev => prev.map(p => ({ ...p, solved: solvedIds.includes(p.id) })))
        }
      }
      const savedStreak = localStorage.getItem('codearena_streak')
      if (savedStreak) {
        const streakData = JSON.parse(savedStreak)
        if (typeof streakData === 'number') setStreak(streakData)
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  useEffect(() => {
    try {
      const solvedIds = problems.filter(p => p.solved).map(p => p.id)
      localStorage.setItem('codearena_solved', JSON.stringify(solvedIds))
      localStorage.setItem('codearena_streak', JSON.stringify(streak))
    } catch {
      // ignore
    }
  }, [problems, streak])

  // ── Auto-scroll chat ──
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // ── Sample data toggle ──
  useEffect(() => {
    if (sampleDataOn) {
      setProblems(prev => prev.map((p, i) => ({ ...p, solved: i < 5 })))
      setStreak(7)
    } else {
      try {
        const savedSolved = localStorage.getItem('codearena_solved')
        if (savedSolved) {
          const solvedIds: number[] = JSON.parse(savedSolved)
          if (Array.isArray(solvedIds)) {
            setProblems(prev => prev.map(p => ({ ...p, solved: solvedIds.includes(p.id) })))
          } else {
            setProblems(prev => prev.map(p => ({ ...p, solved: false })))
          }
        } else {
          setProblems(prev => prev.map(p => ({ ...p, solved: false })))
        }
        const savedStreak = localStorage.getItem('codearena_streak')
        setStreak(savedStreak ? JSON.parse(savedStreak) : 0)
      } catch {
        setProblems(prev => prev.map(p => ({ ...p, solved: false })))
        setStreak(0)
      }
    }
  }, [sampleDataOn])

  // ── Derived Data ──
  const solvedCount = useMemo(() => problems.filter(p => p.solved).length, [problems])
  const totalCount = problems.length
  const easySolved = useMemo(() => problems.filter(p => p.difficulty === 'Easy' && p.solved).length, [problems])
  const easyTotal = useMemo(() => problems.filter(p => p.difficulty === 'Easy').length, [problems])
  const mediumSolved = useMemo(() => problems.filter(p => p.difficulty === 'Medium' && p.solved).length, [problems])
  const mediumTotal = useMemo(() => problems.filter(p => p.difficulty === 'Medium').length, [problems])
  const hardSolved = useMemo(() => problems.filter(p => p.difficulty === 'Hard' && p.solved).length, [problems])
  const hardTotal = useMemo(() => problems.filter(p => p.difficulty === 'Hard').length, [problems])
  const acceptanceRate = useMemo(() => {
    if (totalCount === 0) return 0
    return Math.round((solvedCount / totalCount) * 100)
  }, [solvedCount, totalCount])

  const topicCounts = useMemo(() => {
    const counts: Record<string, { total: number; solved: number }> = {}
    problems.forEach(p => {
      if (Array.isArray(p.topics)) {
        p.topics.forEach(t => {
          if (!counts[t]) counts[t] = { total: 0, solved: 0 }
          counts[t].total++
          if (p.solved) counts[t].solved++
        })
      }
    })
    return counts
  }, [problems])

  const filteredProblems = useMemo(() => {
    return problems.filter(p => {
      if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
      if (difficultyFilter.size > 0 && !difficultyFilter.has(p.difficulty)) return false
      if (topicFilter && !(Array.isArray(p.topics) && p.topics.includes(topicFilter))) return false
      return true
    })
  }, [problems, searchQuery, difficultyFilter, topicFilter])

  const currentProblem = useMemo(() => {
    if (selectedProblemId === null) return null
    return problems.find(p => p.id === selectedProblemId) ?? null
  }, [selectedProblemId, problems])

  // ── Actions ──

  const toggleDifficulty = useCallback((d: string) => {
    setDifficultyFilter(prev => {
      const next = new Set(prev)
      if (next.has(d)) next.delete(d)
      else next.add(d)
      return next
    })
  }, [])

  const openProblem = useCallback((id: number) => {
    setSelectedProblemId(id)
    const prob = problems.find(p => p.id === id)
    if (prob) {
      setUserCode(prob.starterCode[selectedLanguage] || '')
    }
    setTestResults([])
    setOutputText('')
    setSubmissions([])
    setChatMessages([])
    setChatOpen(false)
    setDescriptionTab('description')
    setOutputTab('testcases')
    setShowSuccess(false)
    sessionIdRef.current = `session_${Date.now()}`
    setCurrentView('workspace')
  }, [problems, selectedLanguage])

  const switchLanguage = useCallback((lang: string) => {
    setSelectedLanguage(lang)
    if (currentProblem) {
      setUserCode(currentProblem.starterCode[lang] || '')
    }
  }, [currentProblem])

  const goBack = useCallback(() => {
    setCurrentView('dashboard')
    setSelectedProblemId(null)
    setChatOpen(false)
  }, [])

  // ── Code Execution (Simulated) ──

  const runCode = useCallback(async () => {
    if (!currentProblem) return
    setIsRunning(true)
    setOutputTab('testcases')
    setOutputText('')
    setTestResults([])

    await new Promise(r => setTimeout(r, 300))

    const trimmedCode = userCode.trim()
    if (!trimmedCode || trimmedCode === (currentProblem.starterCode[selectedLanguage] || '').trim()) {
      setOutputText('Error: No solution implemented. Please write your code above.')
      setTestResults(
        Array.isArray(currentProblem.testCases)
          ? currentProblem.testCases.map(tc => ({
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              actualOutput: 'N/A',
              passed: false,
              time: 0,
            }))
          : []
      )
      setIsRunning(false)
      return
    }

    const results: TestResult[] = (Array.isArray(currentProblem.testCases) ? currentProblem.testCases : []).map(tc => {
      const time = 50 + Math.floor(Math.random() * 150)
      const passed = Math.random() > 0.3
      return {
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: passed ? tc.expectedOutput : 'Different output',
        passed,
        time,
      }
    })

    setTestResults(results)
    const passedCount = results.filter(r => r.passed).length
    setOutputText(`Executed ${results.length} test cases: ${passedCount}/${results.length} passed`)
    setIsRunning(false)
  }, [currentProblem, userCode, selectedLanguage])

  const submitCode = useCallback(async () => {
    if (!currentProblem) return
    setIsRunning(true)
    setOutputTab('testcases')
    setOutputText('')
    setTestResults([])

    await new Promise(r => setTimeout(r, 500))

    const trimmedCode = userCode.trim()
    if (!trimmedCode || trimmedCode === (currentProblem.starterCode[selectedLanguage] || '').trim()) {
      setOutputText('Error: No solution implemented.')
      setTestResults(
        Array.isArray(currentProblem.testCases)
          ? currentProblem.testCases.map(tc => ({
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              actualOutput: 'N/A',
              passed: false,
              time: 0,
            }))
          : []
      )
      setIsRunning(false)
      return
    }

    const allPassed = trimmedCode.length > 50
    const results: TestResult[] = (Array.isArray(currentProblem.testCases) ? currentProblem.testCases : []).map(tc => {
      const time = 50 + Math.floor(Math.random() * 150)
      return {
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: allPassed ? tc.expectedOutput : 'Wrong output',
        passed: allPassed,
        time,
      }
    })

    setTestResults(results)
    const passedCount = results.filter(r => r.passed).length

    const submission: Submission = {
      id: submissions.length + 1,
      status: allPassed ? 'Accepted' : 'Wrong Answer',
      language: selectedLanguage,
      timestamp: new Date(),
      passedTests: passedCount,
      totalTests: results.length,
    }
    setSubmissions(prev => [submission, ...prev])

    if (allPassed) {
      setOutputText(`All ${results.length} test cases passed! Solution accepted.`)
      setProblems(prev => prev.map(p => p.id === currentProblem.id ? { ...p, solved: true } : p))
      setStreak(prev => prev + 1)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    } else {
      setOutputText(`${passedCount}/${results.length} test cases passed. Try again.`)
    }

    setIsRunning(false)
  }, [currentProblem, userCode, selectedLanguage, submissions])

  // ── AI Chat ──

  const sendChatMessage = useCallback(async (message: string) => {
    if (!message.trim() || !currentProblem) return

    const userMsg: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    }
    setChatMessages(prev => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const contextMessage = `Problem: ${currentProblem.title}\nDifficulty: ${currentProblem.difficulty}\nDescription: ${currentProblem.description}\nUser's Current Code (${selectedLanguage}):\n\`\`\`${selectedLanguage}\n${userCode}\n\`\`\`\nUser's Question: ${message}`

      const result = await callAIAgent(contextMessage, AGENT_ID, { session_id: sessionIdRef.current })

      if (result.success) {
        let agentData = result?.response?.result as any
        if (typeof agentData === 'string') {
          try {
            agentData = JSON.parse(agentData)
          } catch {
            agentData = { response: agentData, hint_level: 'conceptual', concepts: [] }
          }
        }
        const responseText = agentData?.response || result?.response?.message || 'I can help you with that problem!'
        const hintLevel = agentData?.hint_level || 'conceptual'
        const concepts = Array.isArray(agentData?.concepts) ? agentData.concepts : []

        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: responseText,
          hintLevel,
          concepts,
          timestamp: new Date(),
        }
        setChatMessages(prev => [...prev, assistantMsg])
      } else {
        const errorMsg: ChatMessage = {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        }
        setChatMessages(prev => [...prev, errorMsg])
      }
    } catch {
      const errorMsg: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date(),
      }
      setChatMessages(prev => [...prev, errorMsg])
    }

    setChatLoading(false)
    setActiveAgentId(null)
  }, [currentProblem, selectedLanguage, userCode])

  const requestHint = useCallback(() => {
    setChatOpen(true)
    sendChatMessage("I'm stuck on this problem. Can you give me a hint? Here's what I have so far...")
  }, [sendChatMessage])

  // ── Line Numbers ──
  const lineNumbers = useMemo(() => {
    const lines = userCode.split('\n')
    return lines.map((_, i) => i + 1)
  }, [userCode])

  // ─── RENDER ─────────────────────────────────────────────────────────────────

  if (currentView === 'workspace' && currentProblem) {
    return (
      <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
        {/* Success overlay */}
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card border-2 border-[hsl(80,76%,53%)] p-8 text-center">
              <VscCheck className="text-[hsl(80,76%,53%)] text-6xl mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Accepted!</h2>
              <p className="text-muted-foreground">All test cases passed. Great job!</p>
            </div>
          </div>
        )}

        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={goBack} className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm">
              <VscArrowLeft className="text-lg" />
              <span>Problems</span>
            </button>
            <div className="w-px h-5 bg-border" />
            <h1 className="text-sm font-bold text-foreground">{currentProblem.title}</h1>
            <DifficultyBadge difficulty={currentProblem.difficulty} />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setChatOpen(!chatOpen)} className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium border transition-colors ${chatOpen ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'}`}>
              <FiMessageSquare />
              <span>AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Problem Description */}
          <div className="w-[40%] flex flex-col border-r border-border overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-border bg-card flex-shrink-0">
              <button onClick={() => setDescriptionTab('description')} className={`px-4 py-2 text-xs font-medium transition-colors ${descriptionTab === 'description' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <span className="flex items-center gap-1"><VscBook className="text-sm" /> Description</span>
              </button>
              <button onClick={() => setDescriptionTab('submissions')} className={`px-4 py-2 text-xs font-medium transition-colors ${descriptionTab === 'submissions' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <span className="flex items-center gap-1"><VscGraph className="text-sm" /> Submissions ({submissions.length})</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {descriptionTab === 'description' ? (
                <div className="space-y-4">
                  {/* Title + Difficulty */}
                  <div>
                    <h2 className="text-lg font-bold text-foreground mb-2">{currentProblem.id}. {currentProblem.title}</h2>
                    <div className="flex items-center gap-2 flex-wrap">
                      <DifficultyBadge difficulty={currentProblem.difficulty} />
                      {Array.isArray(currentProblem.topics) && currentProblem.topics.map(t => (
                        <TopicTag key={t} topic={t} />
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="text-sm text-foreground leading-relaxed">
                    {renderMarkdown(currentProblem.description)}
                  </div>

                  {/* Examples */}
                  {Array.isArray(currentProblem.examples) && currentProblem.examples.map((ex, i) => (
                    <div key={i} className="bg-secondary border border-border p-3">
                      <div className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wide">Example {i + 1}</div>
                      <div className="space-y-1 font-mono text-sm">
                        <div><span className="text-muted-foreground">Input: </span><span className="text-foreground">{ex.input}</span></div>
                        <div><span className="text-muted-foreground">Output: </span><span className="text-primary">{ex.output}</span></div>
                        {ex.explanation && <div className="text-muted-foreground text-xs mt-1">{ex.explanation}</div>}
                      </div>
                    </div>
                  ))}

                  {/* Constraints */}
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-2">Constraints:</h3>
                    <ul className="space-y-1">
                      {Array.isArray(currentProblem.constraints) && currentProblem.constraints.map((c, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <VscCircleFilled className="text-[4px] mt-2 flex-shrink-0 text-muted-foreground" />
                          <code className="font-mono text-xs text-foreground">{c}</code>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {submissions.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <VscGraph className="text-4xl mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No submissions yet</p>
                      <p className="text-xs mt-1">Submit your solution to see results here</p>
                    </div>
                  ) : (
                    submissions.map(sub => (
                      <div key={sub.id} className="bg-secondary border border-border p-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {sub.status === 'Accepted' ? (
                            <VscCheck className="text-[hsl(80,76%,53%)] text-lg" />
                          ) : (
                            <VscClose className="text-destructive text-lg" />
                          )}
                          <div>
                            <div className={`text-sm font-medium ${sub.status === 'Accepted' ? 'text-[hsl(80,76%,53%)]' : 'text-destructive'}`}>
                              {sub.status}
                            </div>
                            <div className="text-xs text-muted-foreground">{sub.language} - {sub.passedTests}/{sub.totalTests} tests</div>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {sub.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Editor + Output */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Language Selector */}
            <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border flex-shrink-0">
              <div className="flex items-center gap-2">
                <BiCodeAlt className="text-primary text-lg" />
                <select value={selectedLanguage} onChange={e => switchLanguage(e.target.value)} className="bg-secondary text-foreground border border-border px-2 py-1 text-xs font-medium outline-none cursor-pointer">
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Java">Java</option>
                  <option value="C++">C++</option>
                </select>
              </div>
              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button onClick={requestHint} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[hsl(261,100%,75%)] text-white border border-[hsl(261,100%,65%)] hover:bg-[hsl(261,100%,65%)] transition-colors">
                  <VscLightbulb />
                  <span>Hint</span>
                </button>
                <button onClick={runCode} disabled={isRunning} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground border border-border hover:bg-muted transition-colors disabled:opacity-50">
                  <VscPlay />
                  <span>Run</span>
                </button>
                <button onClick={submitCode} disabled={isRunning} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground border border-primary hover:opacity-90 transition-colors disabled:opacity-50">
                  <VscCheck />
                  <span>Submit</span>
                </button>
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-[65] flex overflow-hidden border-b border-border bg-background">
              {/* Line Numbers */}
              <div className="w-10 bg-card border-r border-border overflow-hidden flex-shrink-0 select-none">
                <div className="py-3 px-1">
                  {lineNumbers.map(n => (
                    <div key={n} className="text-right text-xs text-muted-foreground leading-5 font-mono pr-1">{n}</div>
                  ))}
                </div>
              </div>
              {/* Textarea */}
              <textarea
                value={userCode}
                onChange={e => setUserCode(e.target.value)}
                spellCheck={false}
                className="flex-1 bg-background text-foreground p-3 font-mono text-sm leading-5 resize-none outline-none overflow-auto"
                placeholder="Write your solution here..."
              />
            </div>

            {/* Output Panel */}
            <div className="flex-[35] flex flex-col overflow-hidden bg-card">
              {/* Output Tabs */}
              <div className="flex items-center border-b border-border flex-shrink-0">
                <button onClick={() => setOutputTab('output')} className={`px-4 py-2 text-xs font-medium transition-colors ${outputTab === 'output' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <span className="flex items-center gap-1"><VscTerminal className="text-sm" /> Output</span>
                </button>
                <button onClick={() => setOutputTab('testcases')} className={`px-4 py-2 text-xs font-medium transition-colors ${outputTab === 'testcases' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <span className="flex items-center gap-1"><VscDebug className="text-sm" /> Test Cases</span>
                </button>
                {isRunning && (
                  <div className="ml-auto pr-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent animate-spin" />
                    Running...
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                {outputTab === 'output' ? (
                  <div className="font-mono text-sm">
                    {outputText ? (
                      <pre className={`whitespace-pre-wrap ${outputText.includes('Error') ? 'text-destructive' : outputText.includes('passed') ? 'text-[hsl(80,76%,53%)]' : 'text-foreground'}`}>
                        {outputText}
                      </pre>
                    ) : (
                      <p className="text-muted-foreground text-xs">Run or submit your code to see output</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {testResults.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground">
                        <VscDebug className="text-3xl mx-auto mb-2 opacity-50" />
                        <p className="text-xs">Run your code to see test case results</p>
                      </div>
                    ) : (
                      testResults.map((tr, i) => (
                        <div key={i} className={`border p-2.5 ${tr.passed ? 'border-[hsl(80,76%,53%)]/30 bg-[hsl(80,76%,53%)]/5' : 'border-destructive/30 bg-destructive/5'}`}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              {tr.passed ? <VscCheck className="text-[hsl(80,76%,53%)]" /> : <VscClose className="text-destructive" />}
                              <span className={`text-xs font-bold ${tr.passed ? 'text-[hsl(80,76%,53%)]' : 'text-destructive'}`}>
                                Test {i + 1}: {tr.passed ? 'PASS' : 'FAIL'}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">{tr.time}ms</span>
                          </div>
                          <div className="space-y-0.5 font-mono text-xs">
                            <div><span className="text-muted-foreground">Input: </span><span className="text-foreground">{tr.input}</span></div>
                            <div><span className="text-muted-foreground">Expected: </span><span className="text-primary">{tr.expectedOutput}</span></div>
                            {!tr.passed && (
                              <div><span className="text-muted-foreground">Got: </span><span className="text-destructive">{tr.actualOutput}</span></div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chat Panel (slide-in) */}
          {chatOpen && (
            <div className="w-[320px] flex flex-col border-l border-border bg-card flex-shrink-0 overflow-hidden">
              {/* Chat Header */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-border flex-shrink-0">
                <div className="flex items-center gap-2">
                  <HiOutlineAcademicCap className="text-primary text-lg" />
                  <div>
                    <div className="text-xs font-bold text-foreground">AI Coding Tutor</div>
                    <div className="text-[10px] text-muted-foreground">{currentProblem.title}</div>
                  </div>
                </div>
                <button onClick={() => setChatOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <FiX className="text-lg" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {chatMessages.length === 0 && (
                  <div className="text-center py-8">
                    <VscLightbulb className="text-3xl text-primary mx-auto mb-3" />
                    <p className="text-xs text-muted-foreground mb-1">Need help with this problem?</p>
                    <p className="text-xs text-muted-foreground">Ask a question or request a hint!</p>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] ${msg.role === 'user' ? 'bg-primary text-primary-foreground p-2.5' : 'bg-secondary text-foreground p-2.5 border border-border'}`}>
                      {msg.role === 'assistant' ? (
                        <div>
                          <div className="text-sm leading-relaxed">{renderMarkdown(msg.content)}</div>
                          {msg.hintLevel && (
                            <div className="mt-2 flex items-center gap-1">
                              <span className="text-[10px] px-1.5 py-0.5 bg-[hsl(261,100%,75%)]/20 text-[hsl(261,100%,75%)] border border-[hsl(261,100%,75%)]/30 uppercase tracking-wide font-medium">
                                {msg.hintLevel}
                              </span>
                            </div>
                          )}
                          {Array.isArray(msg.concepts) && msg.concepts.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {msg.concepts.map((c, j) => (
                                <span key={j} className="text-[10px] px-1.5 py-0.5 bg-accent/10 text-accent border border-accent/20">
                                  {c}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm">{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary border border-border p-3 flex items-center gap-1">
                      <div className="w-2 h-2 bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-2 border-t border-border flex-shrink-0">
                <div className="flex gap-1">
                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(chatInput) } }}
                    placeholder="Ask the tutor..."
                    className="flex-1 bg-input border border-border px-2.5 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary transition-colors"
                    disabled={chatLoading}
                  />
                  <button onClick={() => sendChatMessage(chatInput)} disabled={chatLoading || !chatInput.trim()} className="bg-primary text-primary-foreground px-2.5 py-1.5 hover:opacity-90 transition-colors disabled:opacity-50">
                    <VscSend />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ─── DASHBOARD VIEW ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'w-56' : 'w-0'} flex-shrink-0 transition-all duration-200 overflow-hidden border-r border-border bg-card`}>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-6">
              <VscCode className="text-primary text-xl" />
              <span className="font-bold text-foreground text-sm tracking-wide">CODEARENA</span>
            </div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-3 font-medium">Topics</div>
            <div className="space-y-0.5">
              <button onClick={() => setTopicFilter('')} className={`w-full text-left px-2 py-1.5 text-xs transition-colors flex items-center justify-between ${topicFilter === '' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                <span>All Problems</span>
                <span className="text-[10px]">{totalCount}</span>
              </button>
              {ALL_TOPICS.map(topic => {
                const counts = topicCounts[topic]
                if (!counts) return null
                return (
                  <button key={topic} onClick={() => setTopicFilter(topic === topicFilter ? '' : topic)} className={`w-full text-left px-2 py-1.5 text-xs transition-colors flex items-center justify-between ${topicFilter === topic ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                    <span>{topic}</span>
                    <span className="text-[10px]">{counts.solved}/{counts.total}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-card">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-muted-foreground hover:text-foreground transition-colors">
                {sidebarOpen ? <VscChevronLeft className="text-lg" /> : <VscChevronRight className="text-lg" />}
              </button>
              <div className="flex items-center gap-2">
                <VscCode className="text-primary text-xl" />
                <h1 className="text-lg font-bold text-foreground tracking-tight">CodeArena</h1>
              </div>
              <span className="text-xs text-muted-foreground">Interactive Coding Practice</span>
            </div>
            <div className="flex items-center gap-3">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <button onClick={() => setSampleDataOn(!sampleDataOn)} className={`w-9 h-5 flex items-center rounded-full transition-colors ${sampleDataOn ? 'bg-primary' : 'bg-muted'}`}>
                  <div className={`w-3.5 h-3.5 bg-foreground transition-transform mx-0.5 ${sampleDataOn ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-card border border-border p-4 flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  <ProgressRing progress={totalCount > 0 ? (solvedCount / totalCount) * 100 : 0} size={56} strokeWidth={4} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-foreground">{solvedCount}</span>
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-[10px] uppercase tracking-wide mb-0.5">Solved</div>
                  <div className="text-foreground text-lg font-bold">{solvedCount}/{totalCount}</div>
                </div>
              </div>

              <StatCard icon={<HiOutlineFire />} label="Current Streak" value={`${streak} days`} />

              <div className="bg-card border border-border p-4">
                <div className="text-muted-foreground text-[10px] uppercase tracking-wide mb-2">Difficulty Breakdown</div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-12">Easy</span>
                    <div className="flex-1 h-1.5 bg-muted overflow-hidden">
                      <div className="h-full bg-[hsl(80,76%,53%)] transition-all duration-500" style={{ width: `${easyTotal > 0 ? (easySolved / easyTotal) * 100 : 0}%` }} />
                    </div>
                    <span className="text-[10px] text-foreground w-8 text-right">{easySolved}/{easyTotal}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-12">Med</span>
                    <div className="flex-1 h-1.5 bg-muted overflow-hidden">
                      <div className="h-full bg-[hsl(35,100%,50%)] transition-all duration-500" style={{ width: `${mediumTotal > 0 ? (mediumSolved / mediumTotal) * 100 : 0}%` }} />
                    </div>
                    <span className="text-[10px] text-foreground w-8 text-right">{mediumSolved}/{mediumTotal}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-12">Hard</span>
                    <div className="flex-1 h-1.5 bg-muted overflow-hidden">
                      <div className="h-full bg-[hsl(338,95%,56%)] transition-all duration-500" style={{ width: `${hardTotal > 0 ? (hardSolved / hardTotal) * 100 : 0}%` }} />
                    </div>
                    <span className="text-[10px] text-foreground w-8 text-right">{hardSolved}/{hardTotal}</span>
                  </div>
                </div>
              </div>

              <StatCard icon={<FiTarget />} label="Acceptance Rate" value={`${acceptanceRate}%`} />
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Difficulty Chips */}
              {(['Easy', 'Medium', 'Hard'] as const).map(d => {
                const isActive = difficultyFilter.has(d)
                const colors = DIFFICULTY_COLORS[d]
                return (
                  <button key={d} onClick={() => toggleDifficulty(d)} className={`px-3 py-1 text-xs font-bold border transition-colors ${isActive ? `${colors.bg} ${colors.text} border-transparent` : 'bg-secondary text-muted-foreground border-border hover:text-foreground'}`}>
                    {d}
                  </button>
                )
              })}
              <div className="w-px h-6 bg-border" />
              {/* Search */}
              <div className="flex items-center gap-1.5 bg-input border border-border px-2.5 py-1.5 flex-1 max-w-xs">
                <VscSearch className="text-muted-foreground text-sm" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search problems..." className="bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground w-full" />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-muted-foreground hover:text-foreground"><VscClose /></button>
                )}
              </div>
              {/* Topic dropdown */}
              <div className="flex items-center gap-1.5 bg-input border border-border px-2.5 py-1.5">
                <VscFilter className="text-muted-foreground text-sm" />
                <select value={topicFilter} onChange={e => setTopicFilter(e.target.value)} className="bg-transparent text-sm text-foreground outline-none cursor-pointer">
                  <option value="">All Topics</option>
                  {ALL_TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              {(difficultyFilter.size > 0 || searchQuery || topicFilter) && (
                <button onClick={() => { setDifficultyFilter(new Set()); setSearchQuery(''); setTopicFilter('') }} className="text-xs text-destructive hover:text-destructive/80 transition-colors">
                  Clear Filters
                </button>
              )}
            </div>

            {/* Problem List */}
            <div className="border border-border bg-card overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-[40px_1fr_90px_200px_80px] gap-2 px-4 py-2.5 bg-secondary border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                <div></div>
                <div>Title</div>
                <div>Difficulty</div>
                <div>Topics</div>
                <div className="text-right">Accept %</div>
              </div>

              {/* Table Body */}
              {filteredProblems.length === 0 ? (
                <div className="text-center py-12">
                  <VscSearch className="text-3xl text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-sm text-muted-foreground">No problems match your filters</p>
                  <button onClick={() => { setDifficultyFilter(new Set()); setSearchQuery(''); setTopicFilter('') }} className="mt-2 text-xs text-primary hover:underline">
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredProblems.map(problem => (
                  <button key={problem.id} onClick={() => openProblem(problem.id)} className="w-full grid grid-cols-[40px_1fr_90px_200px_80px] gap-2 px-4 py-2.5 items-center border-b border-border hover:bg-secondary/50 transition-colors text-left group">
                    <div className="flex items-center justify-center">
                      {problem.solved ? (
                        <VscCheck className="text-[hsl(80,76%,53%)] text-sm" />
                      ) : (
                        <div className="w-3.5 h-3.5 border border-muted-foreground/30 group-hover:border-primary transition-colors" />
                      )}
                    </div>
                    <div className="text-sm text-foreground group-hover:text-primary transition-colors truncate">
                      {problem.id}. {problem.title}
                    </div>
                    <div>
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </div>
                    <div className="flex flex-wrap gap-1 overflow-hidden">
                      {Array.isArray(problem.topics) && problem.topics.slice(0, 3).map(t => (
                        <TopicTag key={t} topic={t} />
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground text-right">{problem.acceptance}%</div>
                  </button>
                ))
              )}
            </div>

            {/* Agent Info */}
            <div className="bg-card border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <HiOutlineAcademicCap className="text-primary" />
                <span className="text-xs font-bold text-foreground uppercase tracking-wide">Powered By</span>
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 flex-shrink-0 ${activeAgentId ? 'bg-[hsl(80,76%,53%)] animate-pulse' : 'bg-muted-foreground'}`} />
                <div>
                  <div className="text-xs text-foreground font-medium">Coding Tutor Agent</div>
                  <div className="text-[10px] text-muted-foreground">Progressive hints, debugging help, algorithm explanations</div>
                </div>
                <div className="ml-auto text-[10px] text-muted-foreground font-mono">{AGENT_ID.slice(0, 8)}...</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
