import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { agentService } from '../services/agentService'
import { useAuth } from '../hooks/useAuth'

const UploadAgent = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [expandedTemplate, setExpandedTemplate] = useState(false)
  const [expandedExamples, setExpandedExamples] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    tags: '',
    isPremium: false,
    promptGuidelines: '',
    examplePrompts: ['', '', ''],
    pythonFile: null,
    requirementsFile: null,
    supportedLLMs: {
      openai: true,
      anthropic: false,
      google: false
    }
  })
  const [errors, setErrors] = useState({})

  const steps = [
    { id: 1, name: 'Basic Info', icon: '📝' },
    { id: 2, name: 'Configuration', icon: '⚙️' },
    { id: 3, name: 'Code Upload', icon: '💻' },
    { id: 4, name: 'Review', icon: '✅' }
  ]

  // UPDATED CATEGORIES - Match Agent Model
  const categories = [
    { value: 'content', label: 'Content Creation' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'customer-service', label: 'Customer Service' },
    { value: 'data-analysis', label: 'Data Analysis' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'development', label: 'Development' },
    { value: 'sales', label: 'Sales' },
    { value: 'other', label: 'Other' }
  ]

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleExamplePromptChange = (index, value) => {
    const newPrompts = [...formData.examplePrompts]
    newPrompts[index] = value
    setFormData(prev => ({ ...prev, examplePrompts: newPrompts }))
  }

  const handleLLMChange = (llm) => {
    setFormData(prev => ({
      ...prev,
      supportedLLMs: {
        ...prev.supportedLLMs,
        [llm]: !prev.supportedLLMs[llm]
      }
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.name.endsWith('.py')) {
        setErrors(prev => ({ ...prev, pythonFile: 'Please upload a Python (.py) file' }))
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, pythonFile: 'File size must be less than 5MB' }))
        return
      }
      setFormData(prev => ({ ...prev, pythonFile: file }))
      setErrors(prev => ({ ...prev, pythonFile: '' }))
    }
  }

  const handleRequirementsFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.name.endsWith('.txt')) {
        setErrors(prev => ({ ...prev, requirementsFile: 'Please upload a .txt file' }))
        return
      }
      if (file.size > 1 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, requirementsFile: 'File size must be less than 1MB' }))
        return
      }
      setFormData(prev => ({ ...prev, requirementsFile: file }))
      setErrors(prev => ({ ...prev, requirementsFile: '' }))
    }
  }

  const validateStep = (step) => {
    const newErrors = {}

    if (step === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Agent name is required'
      }
      if (!formData.description.trim()) {
        newErrors.description = 'Description is required'
      } else if (formData.description.length < 50) {
        newErrors.description = 'Description must be at least 50 characters'
      }
      if (!formData.category) {
        newErrors.category = 'Category is required'
      }
      if (!formData.tags.trim()) {
        newErrors.tags = 'At least one tag is required'
      }
    }

    if (step === 2) {
      if (!formData.promptGuidelines.trim()) {
        newErrors.promptGuidelines = 'Prompt guidelines are required'
      }
      const hasAtLeastOneLLM = Object.values(formData.supportedLLMs).some(v => v)
      if (!hasAtLeastOneLLM) {
        newErrors.supportedLLMs = 'Select at least one LLM provider'
      }
    }

    if (step === 3) {
      if (!formData.pythonFile) {
        newErrors.pythonFile = 'Python file is required'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4))
    }
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return

    setLoading(true)

    try {
      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('category', formData.category)
      formDataToSend.append('tags', formData.tags)
      formDataToSend.append('isPremium', formData.isPremium)
      formDataToSend.append('promptGuidelines', formData.promptGuidelines)
      
      formData.examplePrompts.forEach((prompt, index) => {
        formDataToSend.append(`examplePrompts[${index}]`, prompt)
      })
      
      Object.entries(formData.supportedLLMs).forEach(([llm, enabled]) => {
        if (enabled) {
          formDataToSend.append('supportedLLMs', llm)
        }
      })

      if (formData.pythonFile) {
        formDataToSend.append('pythonFile', formData.pythonFile)
      }

      if (formData.requirementsFile) {
        formDataToSend.append('requirementsFile', formData.requirementsFile)
      }

      console.log('Submitting agent with file upload') // Debug log

      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:5000/api/agents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      })

      const data = await response.json()

      if (data.success) {
        alert('Agent uploaded successfully!')
        navigate('/my-agents')
      } else {
        alert('Failed to upload agent: ' + data.message)
      }
    } catch (error) {
      console.error('Error creating agent:', error)
      alert('Failed to upload agent: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    navigate('/login')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-light via-white to-blue-50 py-12">
      <div className="container-custom max-w-5xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-primary mb-3">Create AI Agent</h1>
          <p className="text-gray-600 text-lg">
            Share your AI agent with the community in 4 simple steps
          </p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-12">
          <div className="flex items-center justify-between relative">
            {/* Progress Line */}
            <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200 -z-10">
              <div 
                className="h-full bg-gradient-to-r from-[#3F9AAE] to-primary transition-all duration-500"
                style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
              ></div>
            </div>

            {steps.map((step) => (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div 
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all duration-300 ${
                    currentStep >= step.id
                      ? 'bg-gradient-to-br from-[#3F9AAE] to-primary text-white shadow-lg scale-110'
                      : 'bg-white text-gray-400 border-2 border-gray-300'
                  }`}
                >
                  {step.icon}
                </div>
                <p className={`mt-3 text-sm font-medium ${
                  currentStep >= step.id ? 'text-primary' : 'text-gray-400'
                }`}>
                  {step.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center">
                  <span className="text-3xl mr-3">📝</span>
                  Basic Information
                </h2>
                <p className="text-gray-600 mb-6">Let's start with the essentials about your AI agent</p>
              </div>

              <Input
                label="Agent Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Content Writer Pro"
                required
                error={errors.name}
              />

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Provide a detailed description of what your agent does..."
                  required
                  rows={5}
                  className={`w-full px-4 py-3 border rounded-lg text-black focus:ring-2 focus:ring-primary focus:border-transparent resize-none ${
                    errors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-sm text-gray-500">{formData.description.length} / 50 characters minimum</p>
                  {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Category Dropdown */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg text-black focus:ring-2 focus:ring-primary focus:border-transparent appearance-none bg-white ${
                      errors.category ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
                </div>

                <Input
                  label="Tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="e.g., writing, content, marketing"
                  required
                  error={errors.tags}
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
                <input
                  type="checkbox"
                  id="isPremium"
                  name="isPremium"
                  checked={formData.isPremium}
                  onChange={handleChange}
                  className="mt-1 w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label htmlFor="isPremium" className="ml-3 text-sm">
                  <span className="font-semibold text-primary">Make this a Premium Agent</span>
                  <p className="text-gray-600 mt-1">Premium agents require a subscription to access and can help you monetize your work</p>
                </label>
              </div>
            </div>
          )}

          {/* Step 2: Configuration */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center">
                  <span className="text-3xl mr-3">⚙️</span>
                  Agent Configuration
                </h2>
                <p className="text-gray-600 mb-6">Configure how users interact with your agent</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prompt Guidelines <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="promptGuidelines"
                  value={formData.promptGuidelines}
                  onChange={handleChange}
                  placeholder="Explain how users should structure their prompts for best results..."
                  required
                  rows={5}
                  className={`w-full px-4 py-3 border rounded-lg text-black focus:ring-2 focus:ring-primary focus:border-transparent resize-none ${
                    errors.promptGuidelines ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.promptGuidelines && <p className="text-red-500 text-sm mt-1">{errors.promptGuidelines}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Example Prompts
                </label>
                <p className="text-gray-500 text-sm mb-4">Provide 3 example prompts to help users get started</p>
                {formData.examplePrompts.map((prompt, index) => (
                  <div key={index} className="mb-3">
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => handleExamplePromptChange(index, e.target.value)}
                      placeholder={`Example ${index + 1}`}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Supported LLM Providers <span className="text-red-500">*</span>
                </label>
                <p className="text-gray-500 text-sm mb-4">Select which LLM providers your agent supports</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'openai', name: 'OpenAI', subtitle: 'GPT-4, GPT-3.5', icon: '🤖' },
                    { id: 'anthropic', name: 'Anthropic', subtitle: 'Claude', icon: '🧠' },
                    { id: 'google', name: 'Google', subtitle: 'Gemini', icon: '🔍' }
                  ].map((llm) => (
                    <div
                      key={llm.id}
                      onClick={() => handleLLMChange(llm.id)}
                      className={`cursor-pointer p-4 border-2 rounded-lg transition-all duration-300 ${
                        formData.supportedLLMs[llm.id]
                          ? 'border-primary bg-primary bg-opacity-5'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.supportedLLMs[llm.id]}
                          onChange={() => {}}
                          className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary pointer-events-none"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <span className="text-xl mr-2">{llm.icon}</span>
                            <span className="font-semibold text-gray-900">{llm.name}</span>
                          </div>
                          <p className="text-xs text-gray-500">{llm.subtitle}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {errors.supportedLLMs && <p className="text-red-500 text-sm mt-2">{errors.supportedLLMs}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Code Upload */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center">
                  <span className="text-3xl mr-3">💻</span>
                  Upload Agent Code
                </h2>
                <p className="text-gray-600 mb-6">Upload your Python agent file</p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Python File <span className="text-red-500">*</span>
                </label>
                
                <div className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-300 ${
                  formData.pythonFile 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 hover:border-primary bg-gray-50'
                }`}>
                  <input
                    type="file"
                    id="pythonFile"
                    accept=".py"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="pythonFile" className="cursor-pointer">
                    <div className="flex flex-col items-center">
                      {formData.pythonFile ? (
                        <>
                          <svg className="w-20 h-20 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-lg font-semibold text-green-700 mb-2">{formData.pythonFile.name}</p>
                          <p className="text-sm text-gray-600">
                            {(formData.pythonFile.size / 1024).toFixed(2)} KB
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault()
                              setFormData(prev => ({ ...prev, pythonFile: null }))
                            }}
                            className="mt-4 text-red-600 hover:underline text-sm"
                          >
                            Remove file
                          </button>
                        </>
                      ) : (
                        <>
                          <svg className="w-20 h-20 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-lg font-semibold text-gray-700 mb-2">Click to upload Python file</p>
                          <p className="text-sm text-gray-500">or drag and drop</p>
                          <p className="text-xs text-gray-400 mt-2">Maximum file size: 5MB</p>
                        </>
                      )}
                    </div>
                  </label>
                </div>
                {errors.pythonFile && <p className="text-red-500 text-sm mt-2">{errors.pythonFile}</p>}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Requirements File (requirements.txt) <span className="text-amber-600 text-xs">[Optional but Recommended]</span>
                </label>
                
                <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                  formData.requirementsFile 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 hover:border-primary bg-gray-50'
                }`}>
                  <input
                    type="file"
                    id="requirementsFile"
                    accept=".txt"
                    onChange={handleRequirementsFileChange}
                    className="hidden"
                  />
                  <label htmlFor="requirementsFile" className="cursor-pointer">
                    <div className="flex flex-col items-center">
                      {formData.requirementsFile ? (
                        <>
                          <svg className="w-16 h-16 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-base font-semibold text-green-700 mb-2">{formData.requirementsFile.name}</p>
                          <p className="text-sm text-gray-600">
                            {(formData.requirementsFile.size / 1024).toFixed(2)} KB
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault()
                              setFormData(prev => ({ ...prev, requirementsFile: null }))
                            }}
                            className="mt-3 text-red-600 hover:underline text-sm"
                          >
                            Remove file
                          </button>
                        </>
                      ) : (
                        <>
                          <svg className="w-16 h-16 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          <p className="text-base font-semibold text-gray-700 mb-1">Upload requirements.txt</p>
                          <p className="text-sm text-gray-500 mb-2">or click to select file</p>
                          <p className="text-xs text-gray-400">Maximum file size: 1MB</p>
                          <p className="text-xs text-amber-600 mt-2 font-medium">Optional: If not provided, agent must use only built-in Python packages</p>
                        </>
                      )}
                    </div>
                  </label>
                </div>
                {errors.requirementsFile && <p className="text-red-500 text-sm mt-2">{errors.requirementsFile}</p>}
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-lg text-primary mb-2 flex items-center">
                      <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      How to Convert Your Agent for Our Platform
                    </p>
                    <p className="text-sm text-gray-600">Your Python agent must export a Gradio interface. Follow the guide below:</p>
                  </div>
                </div>

                {/* REQUIRED ELEMENTS */}
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <h4 className="font-semibold text-primary mb-3 flex items-center">
                    <span className="text-green-500 mr-2 text-xl">✓</span>
                    Required Elements
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700 ml-4">
                    <li className="flex items-start font-mono">
                      <span className="text-green-500 mr-2">→</span>
                      <span><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">import gradio as gr</code></span>
                    </li>
                    <li className="flex items-start font-mono">
                      <span className="text-green-500 mr-2">→</span>
                      <span><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">def create_gradio_interface():</code> function</span>
                    </li>
                    <li className="flex items-start font-mono">
                      <span className="text-green-500 mr-2">→</span>
                      <span>Return a <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">gr.Interface</code> or <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">gr.Blocks</code></span>
                    </li>
                    <li className="flex items-start font-mono">
                      <span className="text-green-500 mr-2">→</span>
                      <span><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">demo = create_gradio_interface()</code> at module level</span>
                    </li>
                  </ul>
                </div>

                {/* FORBIDDEN */}
                <div className="bg-white rounded-lg p-4 border border-red-100">
                  <h4 className="font-semibold text-red-700 mb-3 flex items-center">
                    <span className="text-red-500 mr-2 text-xl">✗</span>
                    Forbidden (Will Cause Errors)
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700 ml-4 font-mono">
                    <li className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">os.system(), subprocess, eval(), exec()</code>
                    </li>
                    <li className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <span>Hardcoded API keys or secrets</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <span>External file system access</span>
                    </li>
                  </ul>
                </div>

                {/* DEPENDENCIES (requirements.txt) */}
                <div className="bg-white rounded-lg p-4 border border-amber-100 bg-amber-50">
                  <h4 className="font-semibold text-amber-700 mb-3 flex items-center">
                    <span className="text-amber-600 mr-2 text-xl">📦</span>
                    Dependencies (requirements.txt)
                  </h4>
                  <p className="text-sm text-gray-700 mb-3">If your agent needs external packages, upload a <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs">requirements.txt</code> file:</p>
                  <div className="bg-white rounded p-3 font-mono text-xs text-gray-800 mb-3 border border-amber-100">
                    <div>numpy==1.24.0</div>
                    <div>pandas==2.0.0</div>
                    <div>requests==2.31.0</div>
                    <div># Add one package per line</div>
                  </div>
                  <ul className="space-y-1 text-xs text-gray-700 ml-4">
                    <li className="flex items-start">
                      <span className="text-amber-600 mr-2">→</span>
                      <span>Dependencies will be installed automatically before your agent runs</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-amber-600 mr-2">→</span>
                      <span>If no file is uploaded, only built-in Python packages can be used</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-amber-600 mr-2">→</span>
                      <span>Installation may take 30-60 seconds on first execution</span>
                    </li>
                  </ul>
                </div>

                {/* TEMPLATE CODE */}
                <div className="bg-white rounded-lg border border-blue-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedTemplate(!expandedTemplate)}
                    className="w-full px-4 py-3 text-left font-semibold text-primary hover:bg-blue-50 transition flex items-center justify-between"
                  >
                    <span className="flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6 4a2 2 0 012-2h6a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2V4z" />
                      </svg>
                      Copy This Template
                    </span>
                    <svg className={`w-5 h-5 transition transform ${expandedTemplate ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </button>

                  {expandedTemplate && (
                    <div className="p-4 bg-gray-50 border-t border-blue-100 font-mono text-xs overflow-x-auto">
                      <pre className="text-gray-800 whitespace-pre-wrap break-words">{`import gradio as gr

# STEP 1: Add your agent logic here
def process_input(user_input):
    """Replace this with your logic"""
    result = user_input.upper()  # Example: uppercase
    return result


# STEP 2: Create Gradio interface (REQUIRED)
def create_gradio_interface():
    """
    REQUIRED: This function must be named exactly this
    Customize the UI as needed
    """
    demo = gr.Interface(
        fn=process_input,
        inputs=gr.Textbox(label="Input", placeholder="Type something..."),
        outputs=gr.Textbox(label="Output"),
        title="My Custom Agent",
        description="Enter text and see it processed"
    )
    return demo


# STEP 3: Create demo instance (REQUIRED at module level)
demo = create_gradio_interface()


# STEP 4: Test locally (Optional - platform ignores this)
if __name__ == "__main__":
    demo.launch(server_name="0.0.0.0", port=7860)`}</pre>
                    </div>
                  )}
                </div>

                {/* EXAMPLES */}
                <div className="bg-white rounded-lg border border-blue-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedExamples(!expandedExamples)}
                    className="w-full px-4 py-3 text-left font-semibold text-primary hover:bg-blue-50 transition flex items-center justify-between"
                  >
                    <span className="flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      See Examples
                    </span>
                    <svg className={`w-5 h-5 transition transform ${expandedExamples ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </button>

                  {expandedExamples && (
                    <div className="p-4 bg-gray-50 border-t border-blue-100 space-y-4">
                      <div>
                        <p className="font-semibold text-gray-800 mb-2">Example 1: Text Reverser</p>
                        <pre className="text-gray-800 whitespace-pre-wrap break-words font-mono text-xs bg-white p-2 rounded border border-gray-200">{`def process_input(text):
    return text[::-1]

def create_gradio_interface():
    demo = gr.Interface(
        fn=process_input,
        inputs=gr.Textbox(label="Text"),
        outputs=gr.Textbox(label="Reversed"),
        title="Text Reverser"
    )
    return demo

demo = create_gradio_interface()`}</pre>
                      </div>

                      <div>
                        <p className="font-semibold text-gray-800 mb-2">Example 2: Word Counter</p>
                        <pre className="text-gray-800 whitespace-pre-wrap break-words font-mono text-xs bg-white p-2 rounded border border-gray-200">{`def process_input(text):
    words = len(text.split())
    chars = len(text)
    return f"Words: {words}, Characters: {chars}"

def create_gradio_interface():
    demo = gr.Interface(
        fn=process_input,
        inputs=gr.Textbox(label="Enter Text"),
        outputs=gr.Textbox(label="Stats"),
        title="Word Counter"
    )
    return demo

demo = create_gradio_interface()`}</pre>
                      </div>

                      <div>
                        <p className="font-semibold text-gray-800 mb-2">Example 3: Multiple Inputs & Outputs</p>
                        <pre className="text-gray-800 whitespace-pre-wrap break-words font-mono text-xs bg-white p-2 rounded border border-gray-200">{`def process_input(name, age):
    return f"Hello {name}! You are {age} years old."

def create_gradio_interface():
    demo = gr.Interface(
        fn=process_input,
        inputs=[
            gr.Textbox(label="Name"),
            gr.Number(label="Age")
        ],
        outputs=gr.Textbox(label="Result"),
        title="Greeting Agent"
    )
    return demo

demo = create_gradio_interface()`}</pre>
                      </div>
                    </div>
                  )}
                </div>

                {/* QUICK STEPS */}
                <div className="bg-white rounded-lg p-4 border border-green-100">
                  <h4 className="font-semibold text-green-700 mb-3 flex items-center">
                    <span className="text-green-500 mr-2 text-xl">📋</span>
                    Quick Steps to Deploy
                  </h4>
                  <ol className="space-y-2 text-sm text-gray-700 ml-4">
                    <li><span className="font-semibold text-green-700">1.</span> Copy the template above</li>
                    <li><span className="font-semibold text-green-700">2.</span> Replace <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">process_input()</code> with your logic</li>
                    <li><span className="font-semibold text-green-700">3.</span> Test locally: <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">python my_agent.py</code></li>
                    <li><span className="font-semibold text-green-700">4.</span> Upload the <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">.py</code> file below</li>
                    <li><span className="font-semibold text-green-700">5.</span> Complete the form and click "Publish Agent"</li>
                    <li><span className="font-semibold text-green-700">6.</span> Navigate to your agent and click "Execute Agent"</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center">
                  <span className="text-3xl mr-3">✅</span>
                  Review & Submit
                </h2>
                <p className="text-gray-600 mb-6">Review your agent details before publishing</p>
              </div>

              <div className="space-y-6">
                {/* Basic Info Review */}
                <div className="bg-light rounded-lg p-6">
                  <h3 className="font-semibold text-primary mb-4 text-lg">Basic Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{formData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium capitalize">
                        {categories.find(c => c.value === formData.category)?.label || formData.category}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tags:</span>
                      <span className="font-medium">{formData.tags}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className={`font-medium ${formData.isPremium ? 'text-yellow-600' : 'text-green-600'}`}>
                        {formData.isPremium ? 'Premium' : 'Free'}
                      </span>
                    </div>
                    <div className="pt-3 border-t">
                      <span className="text-gray-600 block mb-2">Description:</span>
                      <p className="text-gray-800">{formData.description}</p>
                    </div>
                  </div>
                </div>

                {/* Configuration Review */}
                <div className="bg-light rounded-lg p-6">
                  <h3 className="font-semibold text-primary mb-4 text-lg">Configuration</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-gray-600 block mb-2">Supported LLMs:</span>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(formData.supportedLLMs)
                          .filter(([_, enabled]) => enabled)
                          .map(([llm]) => (
                            <span key={llm} className="px-3 py-1 bg-primary text-white rounded-full text-xs font-medium capitalize">
                              {llm}
                            </span>
                          ))}
                      </div>
                    </div>
                    <div className="pt-3 border-t">
                      <span className="text-gray-600 block mb-2">Example Prompts:</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-800">
                        {formData.examplePrompts.filter(p => p.trim()).map((prompt, i) => (
                          <li key={i}>{prompt}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* File Review */}
                <div className="bg-light rounded-lg p-6">
                  <h3 className="font-semibold text-primary mb-4 text-lg">Python File</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg className="w-10 h-10 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-medium text-gray-900">{formData.pythonFile?.name}</p>
                        <p className="text-xs text-gray-500">{(formData.pythonFile?.size / 1024).toFixed(2)} KB</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
                <svg className="w-6 h-6 text-green-600 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold text-green-800">Ready to publish!</p>
                  <p className="text-sm text-green-700 mt-1">
                    Your agent will be available to the community once you submit.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-10 pt-6 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={currentStep === 1 ? 'invisible' : ''}
            >
              <svg className="w-5 h-5 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button
                type="button"
                variant="primary"
                onClick={nextStep}
              >
                Next Step
                <svg className="w-5 h-5 ml-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                onClick={handleSubmit}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Publishing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Publish Agent
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Add animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}

export default UploadAgent
