import openai from '../openai.js'

export async function generateLearningModule({ topic, difficulty, focusArea, userId }) {
  const prompt = `You are an expert programming educator creating personalized learning content.

Generate a comprehensive learning module with the following specifications:

Topic: ${topic}
Difficulty Level: ${difficulty}
Focus Area: ${focusArea}

The module should include:

1. TITLE: A clear, engaging title for the module
2. INTRODUCTION: Brief overview (2-3 sentences) explaining what will be learned
3. CORE CONCEPTS: Detailed explanation of the main concepts (300-500 words)
4. KEY POINTS: 4-6 bullet points highlighting the most important takeaways
5. EXAMPLES: 2-3 practical code examples with explanations
6. PRACTICE EXERCISES: 3 exercises of varying difficulty
7. TIPS: 3-4 pro tips or common pitfalls to avoid
8. NEXT STEPS: What to learn next after mastering this topic

For ${focusArea}:
${getFocusAreaGuidelines(focusArea)}

Return your response as a JSON object with this exact structure:
{
  "title": "string",
  "introduction": "string",
  "coreConcepts": "string (markdown formatted)",
  "keyPoints": ["array of strings"],
  "examples": [
    {
      "title": "string",
      "code": "string",
      "explanation": "string",
      "language": "javascript or python"
    }
  ],
  "exercises": [
    {
      "difficulty": "easy/medium/hard",
      "question": "string",
      "hint": "string"
    }
  ],
  "tips": ["array of strings"],
  "nextSteps": ["array of strings"],
  "estimatedTime": "number (minutes)"
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert programming educator and technical writer.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.8,
    response_format: { type: 'json_object' }
  })

  const moduleData = JSON.parse(response.choices[0].message.content)

  return {
    title: moduleData.title,
    content: {
      introduction: moduleData.introduction,
      coreConcepts: moduleData.coreConcepts,
      keyPoints: moduleData.keyPoints,
      tips: moduleData.tips,
      nextSteps: moduleData.nextSteps
    },
    examples: moduleData.examples,
    exercises: moduleData.exercises,
    estimatedTime: moduleData.estimatedTime
  }
}

function getFocusAreaGuidelines(focusArea) {
  const guidelines = {
    'dsa': `
- Focus on algorithmic thinking and problem-solving patterns
- Include time and space complexity analysis
- Provide visual explanations where applicable
- Include real-world use cases
    `,
    'development': `
- Focus on practical, production-ready code
- Include best practices and design patterns
- Explain real-world applications
- Include project-based examples
    `,
    'communication': `
- Focus on technical explanation skills
- Include frameworks for explaining solutions
- Practice common interview scenarios
- Improve clarity and confidence in technical discussions
    `,
    'english': `
- Focus on grammar, vocabulary, and sentence structure
- Include technical writing skills
- Practice professional communication
- Improve clarity and articulation
    `
  }

  return guidelines[focusArea] || guidelines['dsa']
}
