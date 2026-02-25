import { ChatOpenAI } from '@langchain/openai'
import { PromptTemplate } from '@langchain/core/prompts'
import { StructuredOutputParser } from '@langchain/core/output_parsers'
import { RunnableSequence } from '@langchain/core/runnables'
import { z } from 'zod'
import dotenv from 'dotenv'

dotenv.config()

// Initialize ChatOpenAI model
const model = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY
})

/**
 * STEP 1: Analyze Code Logic and Correctness
 */
const codeAnalysisSchema = z.object({
  correctness: z.number().min(0).max(10).describe('Algorithmic correctness score'),
  algorithmChoice: z.string().describe('Evaluation of algorithm/data structure choice'),
  timeComplexity: z.string().describe('Time complexity analysis'),
  spaceComplexity: z.string().describe('Space complexity analysis'),
  isOptimal: z.boolean().describe('Whether the solution is optimal'),
  edgeCasesHandled: z.array(z.string()).describe('Edge cases properly handled'),
  edgeCasesMissed: z.array(z.string()).describe('Edge cases missed or not handled')
})

const codeAnalysisParser = StructuredOutputParser.fromZodSchema(codeAnalysisSchema)

const codeAnalysisPrompt = new PromptTemplate({
  template: `You are an expert algorithm analyst evaluating a coding solution for correctness and efficiency.

PROBLEM DESCRIPTION:
{problem}

STUDENT'S PSEUDO-CODE:
{pseudoCode}

STUDENT'S CODE ({language}):
{code}

Analyze the solution thoroughly:
1. **Correctness (0-10)**: How correct is the algorithmic approach? Does it solve the problem?
2. **Algorithm Choice**: Quality of chosen algorithm/data structures
3. **Time Complexity**: Big O time complexity analysis
4. **Space Complexity**: Big O space complexity analysis  
5. **Optimal**: Is this an optimal solution?
6. **Edge Cases Handled**: List edge cases the code handles well
7. **Edge Cases Missed**: List edge cases the code might miss

Be technical and specific in your analysis.

{format_instructions}`,
  inputVariables: ['problem', 'pseudoCode', 'language', 'code'],
  partialVariables: { format_instructions: codeAnalysisParser.getFormatInstructions() }
})

/**
 * STEP 2: Evaluate Code Quality and Style
 */
const codeQualitySchema = z.object({
  readability: z.number().min(0).max(10).describe('Code readability score'),
  organization: z.number().min(0).max(10).describe('Code organization and structure score'),
  namingConventions: z.string().describe('Quality of naming'),
  bestPractices: z.array(z.string()).describe('Best practices followed'),
  codeSmells: z.array(z.string()).describe('Code smells or anti-patterns'),
  suggestions: z.array(z.string()).describe('Specific improvement suggestions')
})

const codeQualityParser = StructuredOutputParser.fromZodSchema(codeQualitySchema)

const codeQualityPrompt = new PromptTemplate({
  template: `You are a senior software engineer reviewing code quality and style.

CODE LANGUAGE: {language}

CODE:
{code}

Evaluate the code quality:
1. **Readability (0-10)**: Is the code easy to read and understand?
2. **Organization (0-10)**: Is the code well-structured?
3. **Naming Conventions**: Quality of variable/function names
4. **Best Practices**: What best practices does this code follow?
5. **Code Smells**: Any anti-patterns or problematic patterns?
6. **Suggestions**: 2-3 specific, actionable improvements

{format_instructions}`,
  inputVariables: ['language', 'code'],
  partialVariables: { format_instructions: codeQualityParser.getFormatInstructions() }
})

/**
 * STEP 3: Evaluate Communication and Explanation
 */
const communicationSchema = z.object({
  clarityScore: z.number().min(0).max(10).describe('Clarity of explanation'),
  completeness: z.number().min(0).max(10).describe('Completeness of explanation'),
  technicalAccuracy: z.string().describe('Technical accuracy assessment'),
  thinkingProcess: z.string().describe('Articulation of thought process'),
  improvements: z.array(z.string()).describe('How to improve communication')
})

const communicationParser = StructuredOutputParser.fromZodSchema(communicationSchema)

const communicationPrompt = new PromptTemplate({
  template: `You are a technical communication expert evaluating how well a programmer explains their solution.

STUDENT'S EXPLANATION:
{explanation}

STUDENT'S PSEUDO-CODE:
{pseudoCode}

Evaluate the communication:
1. **Clarity (0-10)**: How clear and understandable is the explanation?
2. **Completeness (0-10)**: Does it cover all important aspects?
3. **Technical Accuracy**: Is technical terminology used correctly?
4. **Thinking Process**: How well is the problem-solving approach articulated?
5. **Improvements**: 2-3 ways to improve communication

{format_instructions}`,
  inputVariables: ['explanation', 'pseudoCode'],
  partialVariables: { format_instructions: communicationParser.getFormatInstructions() }
})

/**
 * STEP 4: Generate Test Cases for Validation
 */
const testCaseSchema = z.object({
  testCases: z.array(z.object({
    input: z.string(),
    expectedOutput: z.string(),
    category: z.string()
  })),
  reasoning: z.string().describe('Why these test cases are important')
})

const testCaseParser = StructuredOutputParser.fromZodSchema(testCaseSchema)

const testCasePrompt = new PromptTemplate({
  template: `You are a QA engineer generating comprehensive test cases.

PROBLEM DESCRIPTION:
{problem}

Generate 5-7 test cases that thoroughly test this solution:
1. **Basic cases** (happy path)
2. **Edge cases** (empty, single element, boundary values)
3. **Stress cases** (large inputs)

For each test case provide:
- Input (formatted string)
- Expected output (formatted string)
- Category (basic/edge/stress)

Explain why these test cases are important.

{format_instructions}`,
  inputVariables: ['problem'],
  partialVariables: { format_instructions: testCaseParser.getFormatInstructions() }
})

/**
 * STEP 5: Generate Final Comprehensive Evaluation
 */
const finalEvaluationSchema = z.object({
  logic_score: z.number().min(0).max(10),
  code_score: z.number().min(0).max(10),
  communication_score: z.number().min(0).max(10),
  overallGrade: z.string().describe('Letter grade A+ to F'),
  strengths: z.array(z.string()).min(3).max(4),
  improvements: z.array(z.string()).min(3).max(4),
  suggestions: z.array(z.string()).min(3).max(4),
  detailedFeedback: z.string().describe('2-3 paragraphs of comprehensive feedback')
})

const finalEvaluationParser = StructuredOutputParser.fromZodSchema(finalEvaluationSchema)

const finalEvaluationPrompt = new PromptTemplate({
  template: `You are a senior technical interviewer providing final comprehensive assessment feedback.

MULTI-STAGE ANALYSIS RESULTS:

CODE ANALYSIS:
- Correctness: {correctness}/10
- Algorithm Choice: {algorithmChoice}
- Time Complexity: {timeComplexity}
- Space Complexity: {spaceComplexity}
- Optimal Solution: {isOptimal}
- Edge Cases Handled: {edgeCasesHandled}
- Edge Cases Missed: {edgeCasesMissed}

CODE QUALITY:
- Readability: {readability}/10
- Organization: {organization}/10
- Naming: {namingConventions}
- Best Practices: {bestPractices}
- Code Smells: {codeSmells}

COMMUNICATION:
- Clarity: {clarityScore}/10
- Completeness: {completeness}/10
- Technical Accuracy: {technicalAccuracy}
- Thinking Process: {thinkingProcess}

ASSESSMENT CONTEXT:
- Problem Difficulty: {difficulty}
- Time Taken: {timeTaken} minutes (Limit: {timeLimit} minutes)
- Timed Out: {timedOut}

Generate final comprehensive scores and feedback:
1. **Logic Score (0-10)**: Weighted based on correctness, algorithm choice, complexity
2. **Code Score (0-10)**: Based on readability, organization, best practices
3. **Communication Score (0-10)**: Based on clarity and completeness
4. **Overall Grade**: Letter grade (A+, A, A-, B+, B, B-, C+, C, D, F)
5. **Strengths**: 3-4 specific achievements to celebrate
6. **Improvements**: 3-4 constructive areas for growth
7. **Suggestions**: 3-4 specific actionable next steps
8. **Detailed Feedback**: 2-3 paragraphs of comprehensive, encouraging, constructive feedback

Be honest but encouraging. Celebrate strengths while providing constructive criticism.

{format_instructions}`,
  inputVariables: [
    'correctness', 'algorithmChoice', 'timeComplexity', 'spaceComplexity', 'isOptimal',
    'edgeCasesHandled', 'edgeCasesMissed', 'readability', 'organization', 'namingConventions',
    'bestPractices', 'codeSmells', 'clarityScore', 'completeness', 'technicalAccuracy',
    'thinkingProcess', 'difficulty', 'timeTaken', 'timeLimit', 'timedOut'
  ],
  partialVariables: { format_instructions: finalEvaluationParser.getFormatInstructions() }
})

/**
 * Main LangChain Assessment Evaluation Function
 * Multi-step chain for comprehensive assessment
 */
export async function evaluateProgrammingAssessmentWithLangChain(submissionData) {
  try {
    console.log('🔗 Starting LangChain multi-step assessment evaluation...')
    
    // STEP 1: Analyze code logic and approach
    console.log('  Step 1/5: Analyzing code logic...')
    const codeAnalysisChain = RunnableSequence.from([
      codeAnalysisPrompt,
      model,
      codeAnalysisParser
    ])
    
    const codeAnalysis = await codeAnalysisChain.invoke({
      problem: submissionData.problem,
      pseudoCode: submissionData.pseudoCode,
      language: submissionData.language,
      code: submissionData.code
    })
    
    // STEP 2: Evaluate code quality
    console.log('  Step 2/5: Evaluating code quality...')
    const codeQualityChain = RunnableSequence.from([
      codeQualityPrompt,
      model,
      codeQualityParser
    ])
    
    const codeQuality = await codeQualityChain.invoke({
      language: submissionData.language,
      code: submissionData.code
    })
    
    // STEP 3: Evaluate communication
    console.log('  Step 3/5: Evaluating communication...')
    const communicationChain = RunnableSequence.from([
      communicationPrompt,
      model,
      communicationParser
    ])
    
    const communication = await communicationChain.invoke({
      explanation: submissionData.explanation,
      pseudoCode: submissionData.pseudoCode
    })
    
    // STEP 4: Generate test cases
    console.log('  Step 4/5: Generating test cases...')
    const testCaseChain = RunnableSequence.from([
      testCasePrompt,
      model,
      testCaseParser
    ])
    
    const testCases = await testCaseChain.invoke({
      problem: submissionData.problem
    })
    
    // STEP 5: Generate final comprehensive evaluation
    console.log('  Step 5/5: Generating final evaluation...')
    const finalEvaluationChain = RunnableSequence.from([
      finalEvaluationPrompt,
      model,
      finalEvaluationParser
    ])
    
    const finalEvaluation = await finalEvaluationChain.invoke({
      correctness: codeAnalysis.correctness,
      algorithmChoice: codeAnalysis.algorithmChoice,
      timeComplexity: codeAnalysis.timeComplexity,
      spaceComplexity: codeAnalysis.spaceComplexity,
      isOptimal: codeAnalysis.isOptimal,
      edgeCasesHandled: codeAnalysis.edgeCasesHandled.join(', ') || 'None identified',
      edgeCasesMissed: codeAnalysis.edgeCasesMissed.join(', ') || 'None identified',
      readability: codeQuality.readability,
      organization: codeQuality.organization,
      namingConventions: codeQuality.namingConventions,
      bestPractices: codeQuality.bestPractices.join(', ') || 'None identified',
      codeSmells: codeQuality.codeSmells.join(', ') || 'None identified',
      clarityScore: communication.clarityScore,
      completeness: communication.completeness,
      technicalAccuracy: communication.technicalAccuracy,
      thinkingProcess: communication.thinkingProcess,
      difficulty: submissionData.difficulty || 'Medium',
      timeTaken: submissionData.timeTaken || 0,
      timeLimit: submissionData.timeLimit || 30,
      timedOut: submissionData.timedOut || false
    })
    
    console.log('✅ LangChain evaluation complete!')
    console.log(`   Final Scores - Logic: ${finalEvaluation.logic_score}/10, Code: ${finalEvaluation.code_score}/10, Communication: ${finalEvaluation.communication_score}/10`)
    console.log(`   Overall Grade: ${finalEvaluation.overallGrade}`)
    
    // Return comprehensive evaluation result
    return {
      // Legacy format for backward compatibility
      logic_score: finalEvaluation.logic_score,
      code_score: finalEvaluation.code_score,
      communication_score: finalEvaluation.communication_score,
      strengths: finalEvaluation.strengths,
      improvements: finalEvaluation.improvements,
      suggestions: finalEvaluation.suggestions,
      
      // Enhanced LangChain data
      overallGrade: finalEvaluation.overallGrade,
      detailedFeedback: finalEvaluation.detailedFeedback,
      
      // Detailed analysis breakdown
      analysis: {
        codeAnalysis: {
          correctness: codeAnalysis.correctness,
          algorithmChoice: codeAnalysis.algorithmChoice,
          timeComplexity: codeAnalysis.timeComplexity,
          spaceComplexity: codeAnalysis.spaceComplexity,
          isOptimal: codeAnalysis.isOptimal,
          edgeCasesHandled: codeAnalysis.edgeCasesHandled,
          edgeCasesMissed: codeAnalysis.edgeCasesMissed
        },
        codeQuality: {
          readability: codeQuality.readability,
          organization: codeQuality.organization,
          namingConventions: codeQuality.namingConventions,
          bestPractices: codeQuality.bestPractices,
          codeSmells: codeQuality.codeSmells,
          suggestions: codeQuality.suggestions
        },
        communication: {
          clarityScore: communication.clarityScore,
          completeness: communication.completeness,
          technicalAccuracy: communication.technicalAccuracy,
          thinkingProcess: communication.thinkingProcess,
          improvements: communication.improvements
        },
        testCases: {
          cases: testCases.testCases,
          reasoning: testCases.reasoning
        }
      }
    }
    
  } catch (error) {
    console.error('❌ LangChain assessment error:', error)
    throw new Error(`LangChain evaluation failed: ${error.message}`)
  }
}

/**
 * Enhanced Initial Assessment with LangChain
 */
export async function evaluateInitialAssessmentWithLangChain(assessmentData) {
  try {
    console.log('🔗 Starting LangChain initial assessment evaluation...')
    
    const initialAssessmentSchema = z.object({
      skillLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
      reasoning: z.string().describe('Detailed reasoning for skill level'),
      dsaScore: z.number().min(0).max(10),
      communicationScore: z.number().min(0).max(10),
      strengths: z.array(z.string()).min(2).max(3),
      weaknesses: z.array(z.string()).min(2).max(3),
      recommendedFocus: z.array(z.string()).min(3).max(4)
    })
    
    const initialAssessmentParser = StructuredOutputParser.fromZodSchema(initialAssessmentSchema)
    
    const initialAssessmentPrompt = new PromptTemplate({
      template: `You are an AI tutor evaluating a student's initial skill assessment.

BACKGROUND:
- Experience Level: {experience}
- DSA Knowledge: {dsaKnowledge}
- Coding Frequency: {codingFrequency}
- Preferred Language: {preferredLanguage}
- Learning Goals: {goals}

DSA QUESTIONS:
Q1: How would you find duplicate elements in an array?
Answer: {arrayQuestion}

Q2: What is the time complexity of binary search and why?
Answer: {complexityQuestion}

COMMUNICATION/ENGLISH:
Q3: Explain what an API is to a non-technical person.
Answer: {technicalExplanation}

Q4: Complete: "If I _____ (know) about this earlier, I _____ (prepare) better."
Answer: {grammarAnswer}

Evaluate comprehensively:

1. **DSA Score (0-10)**: Assess algorithmic thinking from DSA answers and stated knowledge
2. **Communication Score (0-10)**: Evaluate explanation clarity and English grammar
3. **Skill Level**: Choose ONE:
   - **Beginner**: Limited DSA, basic programming, needs fundamentals
   - **Intermediate**: Decent understanding, can solve medium problems, good communication
   - **Advanced**: Strong DSA, excellent problem-solving, clear communication
4. **Strengths**: 2-3 specific strengths from responses
5. **Weaknesses**: 2-3 areas needing improvement
6. **Recommended Focus**: 3-4 specific learning areas to prioritize

Be constructive, encouraging, and accurate.

{format_instructions}`,
      inputVariables: [
        'experience', 'dsaKnowledge', 'codingFrequency', 'preferredLanguage', 'goals',
        'arrayQuestion', 'complexityQuestion', 'technicalExplanation', 'grammarAnswer'
      ],
      partialVariables: { format_instructions: initialAssessmentParser.getFormatInstructions() }
    })
    
    const chain = RunnableSequence.from([
      initialAssessmentPrompt,
      model,
      initialAssessmentParser
    ])
    
    const result = await chain.invoke(assessmentData)
    
    console.log('✅ Initial assessment evaluation complete!')
    console.log(`   Skill Level: ${result.skillLevel}`)
    console.log(`   DSA Score: ${result.dsaScore}/10, Communication: ${result.communicationScore}/10`)
    
    return result
    
  } catch (error) {
    console.error('❌ LangChain initial assessment error:', error)
    throw new Error(`Initial assessment evaluation failed: ${error.message}`)
  }
}
