import openai from '../openai.js'

// Problem templates for different difficulty levels and topics
const PROBLEM_TOPICS = {
  'arrays': ['Two Sum', 'Best Time to Buy and Sell Stock', 'Contains Duplicate', 'Product of Array Except Self', 'Maximum Subarray'],
  'strings': ['Valid Anagram', 'Valid Palindrome', 'Longest Substring Without Repeating Characters', 'Group Anagrams'],
  'linkedlist': ['Reverse Linked List', 'Merge Two Sorted Lists', 'Linked List Cycle', 'Remove Nth Node From End'],
  'trees': ['Maximum Depth of Binary Tree', 'Same Tree', 'Invert Binary Tree', 'Binary Tree Level Order Traversal'],
  'graphs': ['Number of Islands', 'Clone Graph', 'Pacific Atlantic Water Flow', 'Course Schedule'],
  'dynamic_programming': ['Climbing Stairs', 'House Robber', 'Longest Increasing Subsequence', 'Coin Change'],
  'sorting': ['Merge Intervals', 'Sort Colors', 'Kth Largest Element', 'Top K Frequent Elements'],
  'hashing': ['Two Sum', 'Group Anagrams', 'Valid Sudoku', 'Longest Consecutive Sequence']
}

export async function generateProgrammingProblem({ userProfile, attemptedProblems = [] }) {
  // Determine difficulty based on skill level
  const difficulty = getDifficultyFromSkillLevel(userProfile.skillLevel)
  
  // Select topic based on weak areas or learning path
  const topic = selectTopicFromWeakAreas(userProfile, attemptedProblems)
  
  // Generate a unique problem
  const problemTitle = selectUniqueProblem(topic, attemptedProblems)
  
  const prompt = `You are a technical interview expert creating a coding problem for assessment.

Generate a coding problem with these specifications:

Problem Title: ${problemTitle}
Topic: ${topic}
Difficulty: ${difficulty}
Skill Level of User: ${userProfile.skillLevel || 'Beginner'}

Create a complete problem statement that includes:

1. TITLE: The problem name
2. DESCRIPTION: Clear problem statement (2-3 paragraphs) explaining what needs to be solved
3. CONSTRAINTS: Input constraints, edge cases to consider
4. EXAMPLES: At least 2 examples showing input, output, and explanation
5. HINTS: 2-3 subtle hints without giving away the solution
6. TOPIC_TAG: The main DSA topic this problem belongs to
7. EXPECTED_COMPLEXITY: Time and space complexity expected for optimal solution

Return your response as a JSON object with this exact structure:
{
  "title": "string",
  "description": "string (clear problem statement)",
  "constraints": ["array of constraint strings"],
  "examples": [
    {
      "input": "string (formatted input)",
      "output": "string (expected output)",
      "explanation": "string (why this output)"
    }
  ],
  "hints": ["array of hint strings"],
  "topicTag": "string (e.g., Arrays, Hash Tables, etc.)",
  "expectedComplexity": {
    "time": "string (e.g., O(n))",
    "space": "string (e.g., O(1))"
  },
  "difficulty": "string (Easy/Medium/Hard)"
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert technical interviewer creating high-quality coding problems.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  })

  const problemData = JSON.parse(response.choices[0].message.content)

  // Add time limit based on difficulty
  const timeLimit = getTimeLimitForDifficulty(problemData.difficulty || difficulty)

  return {
    ...problemData,
    timeLimit: timeLimit,
    generatedAt: new Date().toISOString(),
    topic: topic
  }
}

export async function generateMultipleProblems({ userProfile, count = 5 }) {
  // Determine topics based on weak areas
  const topics = getRecommendedTopics(userProfile)
  const difficulty = getDifficultyFromSkillLevel(userProfile.skillLevel)
  
  const prompt = `You are a technical interview expert creating a set of coding problems for assessment.

Generate ${count} diverse coding problems with these specifications:

Difficulty Level: ${difficulty}
Skill Level of User: ${userProfile.skillLevel || 'Beginner'}
Focus Areas: ${topics.join(', ')}

Create problems that cover different topics and patterns. Each problem should be:
- Unique and distinct from others
- Appropriate for the difficulty level
- Include clear examples and constraints

Return your response as a JSON object with this exact structure:
{
  "problems": [
    {
      "title": "string",
      "description": "string (clear problem statement)",
      "constraints": ["array of constraint strings"],
      "examples": [
        {
          "input": "string",
          "output": "string",
          "explanation": "string"
        }
      ],
      "hints": ["array of hint strings"],
      "topicTag": "string",
      "expectedComplexity": {
        "time": "string",
        "space": "string"
      },
      "difficulty": "string"
    }
  ]
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert technical interviewer creating high-quality coding problems.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.8,
    response_format: { type: 'json_object' }
  })

  const data = JSON.parse(response.choices[0].message.content)
  
  return data.problems.map(problem => ({
    ...problem,
    generatedAt: new Date().toISOString()
  }))
}

function getDifficultyFromSkillLevel(skillLevel) {
  const levelMap = {
    'Beginner': 'Easy',
    'Intermediate': 'Medium',
    'Advanced': 'Hard',
    'Expert': 'Hard'
  }
  return levelMap[skillLevel] || 'Easy'
}

// Get time limit in minutes based on difficulty
function getTimeLimitForDifficulty(difficulty) {
  const timeLimits = {
    'Easy': 30,      // 30 minutes for easy problems
    'Medium': 45,    // 45 minutes for medium problems
    'Hard': 60       // 60 minutes for hard problems
  }
  return timeLimits[difficulty] || 30
}

function selectTopicFromWeakAreas(userProfile, attemptedProblems) {
  // Get weak areas from user profile
  const weakAreas = userProfile.weaknesses || []
  
  // Map weak areas to problem topics
  const topicMap = {
    'arrays': 'arrays',
    'strings': 'strings',
    'linked list': 'linkedlist',
    'trees': 'trees',
    'graphs': 'graphs',
    'dynamic programming': 'dynamic_programming',
    'sorting': 'sorting',
    'hash tables': 'hashing',
    'hashing': 'hashing'
  }
  
  // Try to find a weak area topic
  for (const weakness of weakAreas) {
    const weaknessLower = weakness.toLowerCase()
    for (const [key, topic] of Object.entries(topicMap)) {
      if (weaknessLower.includes(key)) {
        return topic
      }
    }
  }
  
  // If no weak areas, rotate through topics
  const allTopics = Object.keys(PROBLEM_TOPICS)
  const attemptedTopics = new Set(attemptedProblems.map(p => p.topic).filter(Boolean))
  
  // Find a topic not attempted yet
  for (const topic of allTopics) {
    if (!attemptedTopics.has(topic)) {
      return topic
    }
  }
  
  // All topics attempted, cycle through
  return allTopics[attemptedProblems.length % allTopics.length]
}

function selectUniqueProblem(topic, attemptedProblems) {
  const topicProblems = PROBLEM_TOPICS[topic] || PROBLEM_TOPICS['arrays']
  const attemptedTitles = new Set(attemptedProblems.map(p => p.title))
  
  // Find a problem not attempted yet
  for (const problem of topicProblems) {
    if (!attemptedTitles.has(problem)) {
      return problem
    }
  }
  
  // All problems in topic attempted, use a variant
  return topicProblems[0] + ' Variant'
}

function getRecommendedTopics(userProfile) {
  const weakAreas = userProfile.weaknesses || []
  const dsaScore = userProfile.dsaScore || 5
  
  if (weakAreas.length > 0) {
    return weakAreas.slice(0, 3)
  }
  
  // Default topics based on DSA score
  if (dsaScore < 4) {
    return ['Arrays', 'Strings', 'Basic Math']
  } else if (dsaScore < 7) {
    return ['Arrays', 'Hash Tables', 'Two Pointers', 'Sorting']
  } else {
    return ['Dynamic Programming', 'Graphs', 'Trees', 'Advanced Algorithms']
  }
}

// Generate problems with specific difficulty levels
export async function generateProblemsWithDifficulties({ userProfile, difficulties, attemptedProblems = [] }) {
  const problems = []
  
  for (const difficulty of difficulties) {
    const topic = selectTopicFromWeakAreas(userProfile, attemptedProblems)
    const problemTitle = selectUniqueProblem(topic, [...attemptedProblems, ...problems])
    
    const prompt = `You are a technical interview expert creating a coding problem for assessment.

Generate a coding problem with these specifications:

Problem Title: ${problemTitle}
Topic: ${topic}
Difficulty: ${difficulty}
Skill Level of User: ${userProfile.skillLevel || 'Beginner'}

Create a complete problem statement that includes:

1. TITLE: The problem name
2. DESCRIPTION: Clear problem statement (2-3 paragraphs) explaining what needs to be solved
3. CONSTRAINTS: Input constraints, edge cases to consider
4. EXAMPLES: At least 2 examples showing input, output, and explanation
5. HINTS: 2-3 subtle hints without giving away the solution
6. TOPIC_TAG: The main DSA topic this problem belongs to
7. EXPECTED_COMPLEXITY: Time and space complexity expected for optimal solution

Return your response as a JSON object with this exact structure:
{
  "title": "string",
  "description": "string (clear problem statement)",
  "constraints": ["array of constraint strings"],
  "examples": [
    {
      "input": "string",
      "output": "string",
      "explanation": "string"
    }
  ],
  "hints": ["array of hint strings"],
  "topicTag": "string",
  "difficulty": "${difficulty}",
  "expectedComplexity": {
    "time": "string",
    "space": "string"
  }
}`

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert technical interviewer creating high-quality coding problems.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })

      const problemData = JSON.parse(response.choices[0].message.content)
      const timeLimit = getTimeLimitForDifficulty(difficulty)

      problems.push({
        ...problemData,
        timeLimit: timeLimit,
        generatedAt: new Date().toISOString(),
        topic: topic,
        difficulty: difficulty
      })
    } catch (error) {
      console.error(`Error generating ${difficulty} problem:`, error)
      throw error
    }
  }
  
  return problems
}

