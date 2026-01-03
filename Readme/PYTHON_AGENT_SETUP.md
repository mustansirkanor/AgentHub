# Python Agent Execution System - Complete Setup Guide

## Overview

This system enables uploading Python agent files, storing them, and executing them as Gradio interfaces dynamically.

### Architecture
```
Frontend (Port 3000)
    ↓
Express Backend (Port 5000)
    ↓
Python FastAPI Server (Port 8000)
    ↓
Dynamically Loaded Gradio Agents
```

## Files Modified/Created

### 1. **python_server.py** (NEW - Project Root)
- FastAPI application that dynamically loads and runs Python agents
- Mounts Gradio interfaces at `/agent/{agent_id}`
- Supports CORS for frontend and backend communication
- Features:
  - `/api/agents/execute` - Load and mount agent
  - `/api/agents/running` - List running agents
  - `/api/agents/{id}/stop` - Stop agent

### 2. **backend/src/controllers/agentController.js** (UPDATED)
- Added multer configuration for `.py` file uploads
- Updated `createAgent()` to save files as `{agentId}.py`
- Updated `executeAgent()` to call Python server via axios
- Exports `uploadMiddleware` for multer integration

### 3. **backend/src/routes/agentRoutes.js** (UPDATED)
- Added `uploadMiddleware` to POST `/` route
- Multer now handles file uploads before controller execution

### 4. **backend/.env** (UPDATED)
- Added: `PYTHON_SERVER_URL=http://localhost:8000`

### 5. **frontend/src/pages/UploadAgent.jsx** (UPDATED)
- Changed to use FormData for file uploads
- Removes need for custom `agentService.createAgent()`
- Sends direct POST with Authorization header

### 6. **frontend/src/pages/AgentDetail.jsx** (UPDATED)
- Added `gradioUrl` state for iframe display
- Added `handleExecuteAgent()` function to trigger Python server
- Shows "Execute Agent" button when agent not running
- Displays iframe with Gradio UI when agent is running
- Supports closing agent and showing interface again

## Installation & Setup

### Step 1: Install Python Dependencies

The Python server requires FastAPI, Uvicorn, and Gradio:

```bash
pip install fastapi uvicorn gradio pydantic
```

If you want to use agents with ML capabilities:

```bash
pip install langchain langchain-core langchain-community
pip install chromadb sentence-transformers pypdf
pip install google-api-python-client youtube-transcript-api
pip install openai google-genai anthropic
pip install python-pptx pillow
```

### Step 2: Ensure Backend Dependencies

```bash
cd backend
npm install
# Verify multer and axios are installed
npm ls multer axios
```

### Step 3: Create Uploads Directory

The system creates this automatically, but ensure backend has write permissions:

```bash
mkdir -p backend/src/uploads
chmod 755 backend/src/uploads
```

## Running the System

### Terminal 1: Start Python FastAPI Server

```bash
cd D:\previous\Projects\AI_agents
python python_server.py
```

**Expected Output:**
```
============================================================
🚀 AI Agents Server Starting
============================================================
📁 Uploads directory: D:\previous\Projects\AI_agents\backend\src\uploads
🔗 Server URL: http://localhost:8000
📡 CORS enabled for: http://localhost:3000, http://localhost:5000
============================================================
```

### Terminal 2: Start Express Backend

```bash
cd D:\previous\Projects\AI_agents\backend
npm run dev
```

**Expected Output:**
```
Server running on port 5000
MongoDB Connected: mern-chat-shard-00-01.vzhhf.mongodb.net
```

### Terminal 3: Start React Frontend

```bash
cd D:\previous\Projects\AI_agents\frontend
npm run dev
```

**Expected Output:**
```
VITE v4.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

## Usage Flow

### 1. Upload Agent

1. Navigate to `/upload-agent`
2. Fill in:
   - **Basic Info**: Name, description, category, tags
   - **Configuration**: Guidelines, example prompts, supported LLMs
   - **Code Upload**: Select your Python `.py` file
   - **Review**: Verify all details
3. Click "Publish Agent"
4. File saved as: `backend/src/uploads/{agentId}.py`

### 2. Execute Agent

1. Navigate to agent detail page
2. Click "Execute Agent" button
3. Python server loads the `.py` file
4. Gradio interface mounts at `http://localhost:8000/agent/{agentId}`
5. Frontend displays interface in iframe
6. Interact with the Gradio UI
7. Click "Close Agent" to unmount

## Python Agent File Requirements

Your uploaded `.py` file must export a Gradio interface as one of:

### Option 1: Function

```python
import gradio as gr

def create_gradio_interface():
    with gr.Blocks() as demo:
        gr.Markdown("# My Agent")
        input_text = gr.Textbox(label="Input")
        output_text = gr.Textbox(label="Output")
        
        def process(text):
            return f"Processed: {text}"
        
        input_text.change(process, input_text, output_text)
    
    return demo
```

### Option 2: Module Variable

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown("# My Agent")
    input_text = gr.Textbox(label="Input")
    output_text = gr.Textbox(label="Output")
    
    def process(text):
        return f"Processed: {text}"
    
    input_text.change(process, input_text, output_text)

# Export as 'demo'
```

### Option 3: Interface Variable

```python
import gradio as gr

interface = gr.Interface(
    fn=lambda x: f"Processed: {x}",
    inputs="textbox",
    outputs="textbox"
)
```

## API Endpoints

### Node.js Backend (Port 5000)

#### Create Agent with File Upload
```bash
POST /api/agents
Content-Type: multipart/form-data
Authorization: Bearer {token}

Body:
- name: string
- description: string
- category: string
- tags: string (comma-separated)
- isPremium: boolean
- promptGuidelines: string
- examplePrompts[0..2]: string[]
- supportedLLMs: string[] (openai, anthropic, google)
- pythonFile: file (.py only, max 5MB)
```

#### Execute Agent
```bash
POST /api/agents/{agentId}/execute
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "gradioUrl": "http://localhost:8000/agent/{agentId}",
    "agentName": "...",
    "status": "running"
  }
}
```

### Python FastAPI Server (Port 8000)

#### Execute Agent
```bash
POST /api/agents/execute
Content-Type: application/json

Body:
{
  "agent_id": "string",
  "python_file_path": "/path/to/{agentId}.py",
  "agent_name": "string (optional)"
}

Response:
{
  "status": "success",
  "agent_id": "...",
  "gradio_url": "http://localhost:8000/agent/{agent_id}"
}
```

#### List Running Agents
```bash
GET /api/agents/running

Response:
{
  "status": "success",
  "agents": [
    {
      "agent_id": "...",
      "name": "...",
      "path": "/agent/...",
      "status": "running"
    }
  ],
  "count": 1
}
```

#### Stop Agent
```bash
DELETE /api/agents/{agent_id}/stop

Response:
{
  "status": "success",
  "message": "Agent {agent_id} stopped"
}
```

## Troubleshooting

### Issue: "Failed to start agent on Python server"

**Check:**
1. Python server is running on port 8000
2. `PYTHON_SERVER_URL=http://localhost:8000` in `.env`
3. Python has FastAPI: `pip install fastapi uvicorn`

### Issue: "Module not found" or "Import errors"

**Fix:**
- Ensure all Python dependencies are in agent file
- Use standard library functions when possible
- Test agent file locally: `python your_agent.py`

### Issue: Gradio interface not displaying in iframe

**Check:**
1. Browser console for CORS errors
2. Agent file has valid Gradio interface
3. Python server mounted interface correctly (check terminal logs)

### Issue: "File not found" on Windows

**Fix:**
- Use forward slashes in paths
- Ensure `backend/src/uploads/` directory exists
- Check file permissions

## Performance Notes

- **File Size Limit**: 5MB per agent
- **Python Execution Timeout**: 30 seconds (configurable)
- **Concurrent Agents**: Multiple agents can run simultaneously
- **Memory**: Each loaded agent stays in memory until stopped

## Security Considerations

1. **File Validation**: Only `.py` files allowed, max 5MB
2. **Authentication**: All endpoints require JWT token (except public agents)
3. **CORS**: Limited to localhost (configure for production)
4. **Code Execution**: Python agents run with Python process privileges
5. **Secrets**: Don't hardcode API keys in agent files

## Next Steps

1. Upload a test Python agent with Gradio interface
2. Navigate to agent detail page
3. Click "Execute Agent"
4. Interact with the Gradio UI in the iframe
5. Monitor Python server logs for debugging

---

**Support**: Check terminal logs for detailed error messages during execution.
