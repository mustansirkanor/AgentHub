// Mock database
export const mockDatabase = {
  users: [
    {
      _id: 'user-1',
      email: 'demo@agenthub.com',
      subscriptionTier: 'premium',
      apiKeys: {
        openai: 'sk-mock-*********************',
        anthropic: 'sk-ant-mock-***********',
        google: 'AIza-mock-**************'
      },
      uploadedAgents: ['4', '5'],
      usageStats: {
        requestsThisMonth: 125,
        totalRequests: 1250,
        lastResetDate: new Date()
      },
      createdAt: new Date('2024-01-15')
    }
  ],
  
  agents: [
    {
      _id: '1',
      name: 'Content Writer Pro',
      description: 'Generate high-quality blog posts, articles, and marketing copy with advanced AI capabilities. This agent uses sophisticated prompting techniques to create engaging, SEO-optimized content.',
      category: 'content',
      tags: ['writing', 'content', 'marketing', 'SEO'],
      isPremium: false,
      rating: 4.8,
      usageCount: 1245,
      creatorId: 'system',
      pythonFile: 'content_writer.py',
      promptGuidelines: 'Provide a topic, target audience, desired tone, and word count. Be specific about key points to cover.',
      examplePrompts: [
        'Write a 1000-word blog post about AI in healthcare for a general audience',
        'Create an engaging product description for a smartwatch targeting fitness enthusiasts',
        'Generate a professional LinkedIn article about remote work trends'
      ],
      supportedLLMs: ['openai', 'anthropic', 'google'],
      createdAt: new Date('2024-02-01')
    },
    {
      _id: '2',
      name: 'Data Analyzer',
      description: 'Analyze complex datasets and generate insights with statistical analysis. Perfect for business intelligence and data-driven decision making.',
      category: 'data-analysis',
      tags: ['data', 'analytics', 'insights', 'statistics'],
      isPremium: true,
      rating: 4.9,
      usageCount: 892,
      creatorId: 'system',
      pythonFile: 'data_analyzer.py',
      promptGuidelines: 'Provide your dataset in CSV format or describe the data structure. Specify what insights you need.',
      examplePrompts: [
        'Analyze this sales data and identify trends over the last 6 months',
        'Find correlations between customer demographics and purchase behavior',
        'Generate a summary report with key performance indicators'
      ],
      supportedLLMs: ['openai', 'anthropic'],
      createdAt: new Date('2024-02-10')
    },
    {
      _id: '3',
      name: 'Email Automator',
      description: 'Automate email responses and customer communications intelligently. Draft professional emails for any situation.',
      category: 'automation',
      tags: ['email', 'automation', 'customer-service', 'communication'],
      isPremium: false,
      rating: 4.6,
      usageCount: 654,
      creatorId: 'system',
      pythonFile: 'email_automator.py',
      promptGuidelines: 'Describe the email context, recipient, and desired tone. Include key points to address.',
      examplePrompts: [
        'Draft a professional follow-up email after a job interview',
        'Create a customer service response for a delayed order complaint',
        'Generate a sales outreach email for SaaS product'
      ],
      supportedLLMs: ['openai', 'anthropic', 'google'],
      createdAt: new Date('2024-02-15')
    },
    {
      _id: '4',
      name: 'Research Assistant',
      description: 'Conduct comprehensive research and summarize findings from multiple sources. Perfect for academic and business research.',
      category: 'research',
      tags: ['research', 'summary', 'analysis', 'academic'],
      isPremium: true,
      rating: 4.9,
      usageCount: 1523,
      creatorId: 'user-1',
      pythonFile: 'research_assistant.py',
      promptGuidelines: 'Provide your research topic and specific questions. Mention any sources or constraints.',
      examplePrompts: [
        'Research the impact of AI on job markets and provide a summary',
        'Summarize recent developments in quantum computing',
        'Compare different cloud computing platforms for small businesses'
      ],
      supportedLLMs: ['openai', 'anthropic'],
      createdAt: new Date('2024-03-01')
    },
    {
      _id: '5',
      name: 'Code Generator',
      description: 'Generate clean, production-ready code in multiple programming languages. Includes documentation and best practices.',
      category: 'automation',
      tags: ['coding', 'programming', 'development', 'automation'],
      isPremium: true,
      rating: 4.7,
      usageCount: 2103,
      creatorId: 'user-1',
      pythonFile: 'code_generator.py',
      promptGuidelines: 'Specify programming language, functionality needed, and any frameworks or libraries to use.',
      examplePrompts: [
        'Create a React component for a responsive image gallery',
        'Generate a Python script to scrape website data',
        'Write a Node.js API endpoint for user authentication'
      ],
      supportedLLMs: ['openai', 'anthropic', 'google'],
      createdAt: new Date('2024-03-05')
    },
    {
      _id: '6',
      name: 'Social Media Manager',
      description: 'Create engaging social media posts optimized for different platforms. Includes hashtag suggestions.',
      category: 'content',
      tags: ['social-media', 'marketing', 'engagement', 'content'],
      isPremium: false,
      rating: 4.5,
      usageCount: 987,
      creatorId: 'system',
      pythonFile: 'social_media_manager.py',
      promptGuidelines: 'Specify platform (Twitter, LinkedIn, Instagram), topic, and tone. Mention target audience.',
      examplePrompts: [
        'Create 5 LinkedIn posts about tech industry trends',
        'Generate Instagram caption for product launch',
        'Write engaging Twitter thread about productivity tips'
      ],
      supportedLLMs: ['openai', 'anthropic', 'google'],
      createdAt: new Date('2024-03-10')
    }
  ],

  executions: []
}

// Helper to simulate delay
export const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))
