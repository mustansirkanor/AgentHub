import Agent from '../models/Agent.js';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { executePythonAgent } from '../utils/pythonExecutor.js';
import multer from 'multer';
import fs from 'fs';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// Multer Configuration for Python File Uploads
// ============================================================================

const uploadsDir = path.resolve(__dirname, '../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✓ Created uploads directory:', uploadsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Files will be renamed to agentId.py after agent creation
    cb(null, file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  // Only allow Python files
  if (!file.originalname.endsWith('.py')) {
    return cb(new Error('Only Python (.py) files are allowed'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});
// Use a mixed file filter so different fields can accept different extensions
const mixedFileFilter = (req, file, cb) => {
  // Allow .py for pythonFile and .txt for requirementsFile
  if (file.fieldname === 'pythonFile') {
    if (!file.originalname.endsWith('.py')) {
      return cb(new Error('Only Python (.py) files are allowed for pythonFile'), false);
    }
  } else if (file.fieldname === 'requirementsFile') {
    if (!file.originalname.endsWith('.txt')) {
      return cb(new Error('Only .txt files are allowed for requirementsFile'), false);
    }
  }
  cb(null, true);
};

const mixedUpload = multer({
  storage,
  fileFilter: mixedFileFilter,
  limits: {
    // keep a reasonable limit; individual file sizes are validated by multer
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Middleware that handles both pythonFile and requirementsFile
export const uploadMiddleware = mixedUpload.fields([
  { name: 'pythonFile', maxCount: 1 },
  { name: 'requirementsFile', maxCount: 1 }
]);

export const getAllAgents = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    let query = { isPublic: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;
    const agents = await Agent.find(query)
      .populate('creator', 'name email')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Agent.countDocuments(query);

    res.status(200).json({
      success: true,
      data: agents,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAgentById = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id).populate('creator', 'name email');

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    res.status(200).json({
      success: true,
      data: agent,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAgent = async (req, res) => {
  try {
    const { name, description, category, tags, isPremium, promptGuidelines, examplePrompts, supportedLLMs } = req.body;

    if (!name || !description || !category) {
      // Clean up uploaded files if validation fails
      if (req.files?.pythonFile?.[0]) {
        fs.unlinkSync(req.files.pythonFile[0].path);
      }
      if (req.files?.requirementsFile?.[0]) {
        fs.unlinkSync(req.files.requirementsFile[0].path);
      }
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Create agent in database
    const agent = await Agent.create({
      name,
      description,
      category,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      isPremium: isPremium === 'true' || isPremium === true,
      promptGuidelines,
      examplePrompts: Array.isArray(examplePrompts) ? examplePrompts.filter(p => p.trim()) : [],
      supportedLLMs: Array.isArray(supportedLLMs) ? supportedLLMs : [],
      creator: req.user._id,
      pythonFilePath: null,
      requirementsFilePath: null,
    });

    // Handle Python file upload
    if (req.files?.pythonFile?.[0]) {
      try {
        const newFileName = `${agent._id}.py`;
        const newFilePath = path.join(uploadsDir, newFileName);
        fs.renameSync(req.files.pythonFile[0].path, newFilePath);
        
        agent.pythonFilePath = newFilePath;
        console.log(`✓ Agent file saved: ${newFilePath}`);
      } catch (fileError) {
        console.error('Error handling Python file:', fileError);
        agent.pythonFilePath = null;
      }
    }

    // Handle requirements.txt upload
    if (req.files?.requirementsFile?.[0]) {
      try {
        const reqFileName = `${agent._id}-requirements.txt`;
        const reqFilePath = path.join(uploadsDir, reqFileName);
        fs.renameSync(req.files.requirementsFile[0].path, reqFilePath);
        
        agent.requirementsFilePath = reqFilePath;
        console.log(`✓ Requirements file saved: ${reqFilePath}`);
      } catch (fileError) {
        console.error('Error handling requirements file:', fileError);
        agent.requirementsFilePath = null;
      }
    }

    await agent.save();

    res.status(201).json({
      success: true,
      message: 'Agent created successfully',
      data: agent,
    });
  } catch (error) {
    // Clean up uploaded files if agent creation fails
    if (req.files?.pythonFile?.[0]) {
      try {
        fs.unlinkSync(req.files.pythonFile[0].path);
      } catch (e) {
        console.error('Error deleting Python file:', e);
      }
    }
    if (req.files?.requirementsFile?.[0]) {
      try {
        fs.unlinkSync(req.files.requirementsFile[0].path);
      } catch (e) {
        console.error('Error deleting requirements file:', e);
      }
    }
    console.error('Error creating agent:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAgent = async (req, res) => {
  try {
    let agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    // Check ownership
    if (agent.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this agent' });
    }

    agent = await Agent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: agent,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAgent = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    // Check ownership
    if (agent.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this agent' });
    }

    await Agent.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Agent deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const executeAgent = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    console.log(`\n📋 Agent Details:`);
    console.log(`   ID: ${agent._id}`);
    console.log(`   Name: ${agent.name}`);
    console.log(`   Python File Path: ${agent.pythonFilePath}`);

    // Check if agent has a Python file - try both stored path and reconstructed path
    let pythonFilePath = agent.pythonFilePath;
    
    // If no path stored, try to construct it
    if (!pythonFilePath) {
      pythonFilePath = path.join(uploadsDir, `${agent._id}.py`);
      console.log(`   Constructed path: ${pythonFilePath}`);
    }

    // Verify file exists
    if (!fs.existsSync(pythonFilePath)) {
      console.log(`   ✗ File not found at: ${pythonFilePath}`);
      
      // List what files are in the uploads directory
      try {
        const files = fs.readdirSync(uploadsDir);
        console.log(`   Files in uploads: ${files.join(', ')}`);
      } catch (e) {
        console.log(`   Could not read uploads directory`);
      }

      return res.status(400).json({ 
        success: false, 
        message: 'Agent does not have an executable Python file. Please upload a Python file.',
        path: pythonFilePath
      });
    }

    console.log(`   ✓ File exists at: ${pythonFilePath}`);

    try {
      // Get Python server URL from environment
      const pythonServerUrl = process.env.PYTHON_SERVER_URL || 'http://localhost:8000';
      
      console.log(`📤 Sending execution request to Python server: ${pythonServerUrl}`);
      console.log(`   Agent: ${agent.name} (${agent._id})`);
      console.log(`   File: ${pythonFilePath}`);

      // Call Python server to execute agent
      const response = await axios.post(`${pythonServerUrl}/api/agents/execute`, {
        agent_id: agent._id.toString(),
        python_file_path: pythonFilePath,
        agent_name: agent.name,
        requirements_file_path: agent.requirementsFilePath || null,
      }, {
        timeout: 30000,
      });

      // Update usage stats
      agent.usage.totalExecutions += 1;
      agent.usage.lastExecuted = new Date();
      await agent.save();

      console.log(`✓ Agent execution successful: ${response.data.gradio_url}`);

      res.status(200).json({
        success: true,
        data: {
          agentId: agent._id,
          agentName: agent.name,
          executedAt: new Date(),
          status: 'running',
          gradioUrl: response.data.gradio_url,
          frontendUrl: `/agent/${agent._id}`
        }
      });

    } catch (axiosError) {
      console.error('✗ Python server error:', axiosError.response?.data || axiosError.message);
      res.status(503).json({
        success: false,
        message: 'Failed to start agent on Python server',
        error: axiosError.response?.data?.detail || axiosError.message
      });
    }
  } catch (error) {
    console.error('✗ Agent execution error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
