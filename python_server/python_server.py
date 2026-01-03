"""
python_server.py - Multi-Process AI Agents Server with Requirements Installation
Loads agents dynamically and installs dependencies before execution
"""

import os
import sys
import importlib.util
import subprocess
import time
import socket
from pathlib import Path
from typing import Dict, Optional
import threading

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# Configuration
UPLOADS_DIR = Path(__file__).parent / "backend" / "src" / "uploads"
RUNNING_AGENTS: Dict[str, dict] = {}
PORT_START = 7860
PORT_END = 7960
USED_PORTS = set()

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

# FastAPI setup
app = FastAPI(title="AI Agents Server - Multi-Process")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000", "http://127.0.0.1:3000", "http://127.0.0.1:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ExecuteAgentRequest(BaseModel):
    agent_id: str
    python_file_path: str
    agent_name: Optional[str] = None
    requirements_file_path: Optional[str] = None

def get_available_port() -> Optional[int]:
    for port in range(PORT_START, PORT_END):
        if port not in USED_PORTS:
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                result = sock.connect_ex(('localhost', port))
                sock.close()
                if result != 0:
                    USED_PORTS.add(port)
                    return port
            except:
                continue
    return None

def release_port(port: int):
    USED_PORTS.discard(port)

def install_requirements(requirements_file_path: Optional[str], agent_id: str) -> bool:
    """Install Python dependencies from requirements.txt"""
    if not requirements_file_path or not Path(requirements_file_path).exists():
        print(f"   ℹ No requirements file for agent {agent_id}")
        return True
    
    try:
        print(f"   📦 Installing requirements from: {requirements_file_path}")
        result = subprocess.run(
            [sys.executable, "-m", "pip", "install", "-q", "-r", requirements_file_path],
            capture_output=True,
            text=True,
            timeout=300  # 5-minute timeout
        )
        
        if result.returncode != 0:
            print(f"   ✗ Failed to install requirements:")
            print(result.stderr)
            return False
        
        print(f"   ✓ Requirements installed successfully")
        return True
    except subprocess.TimeoutExpired:
        print(f"   ✗ Requirements installation timed out (5 minutes)")
        return False
    except Exception as e:
        print(f"   ✗ Error installing requirements: {e}")
        return False

def create_launcher_script(file_path: str, port: int) -> str:
    """Create launcher with FIXED path handling for Windows"""
    # Convert to forward slashes or use raw string to avoid escape issues
    safe_path = file_path.replace('\\', '/').replace('\\', '/')

    return f'''import sys
import importlib.util
from pathlib import Path
import traceback

try:
    # Use raw string or forward slashes - FIXED!
    file_path = Path(r"{file_path}")

    if not file_path.exists():
        print(f"ERROR: File not found: {{file_path}}")
        sys.exit(1)

    print(f"Loading agent from: {{file_path}}")

    spec = importlib.util.spec_from_file_location("agent_module", file_path)
    if not spec or not spec.loader:
        print("ERROR: Failed to load module spec")
        sys.exit(1)

    module = importlib.util.module_from_spec(spec)
    sys.modules["agent_module"] = module

    print("Executing module...")
    spec.loader.exec_module(module)
    print("Module executed successfully")

    # Find Gradio interface
    interface = None
    if hasattr(module, 'create_gradio_interface'):
        print("Found create_gradio_interface()")
        interface = module.create_gradio_interface()
    elif hasattr(module, 'demo'):
        print("Found demo")
        interface = module.demo
    elif hasattr(module, 'interface'):
        print("Found interface")
        interface = module.interface
    else:
        print("ERROR: No Gradio interface found")
        print(f"Available attributes: {{[x for x in dir(module) if not x.startswith('_')]}}")
        sys.exit(1)

    if not interface:
        print("ERROR: Interface is None")
        sys.exit(1)

    print(f"Launching Gradio on port {port}...")
    interface.launch(
        server_name="0.0.0.0",
        server_port={port},
        share=False,
        quiet=False,
        show_error=True
    )

except Exception as e:
    print(f"FATAL ERROR: {{e}}")
    traceback.print_exc()
    sys.exit(1)
'''

def log_subprocess_output(process, agent_id):
    """Log subprocess output in real-time"""
    try:
        for line in iter(process.stdout.readline, ''):
            if line:
                print(f"[Agent {agent_id}] {line.rstrip()}")
    except:
        pass

def launch_agent_subprocess(agent_id: str, file_path: str, port: int) -> Optional[subprocess.Popen]:
    try:
        # Verify file exists
        if not Path(file_path).exists():
            print(f"   ✗ File does not exist: {file_path}")
            return None

        # Create launcher
        launcher_path = UPLOADS_DIR / f"launcher_{agent_id}.py"
        launcher_content = create_launcher_script(file_path, port)

        with open(launcher_path, 'w', encoding='utf-8') as f:
            f.write(launcher_content)

        print(f"   Created launcher: {launcher_path}")

        # Start subprocess with proper output handling
        process = subprocess.Popen(
            [sys.executable, str(launcher_path)],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            universal_newlines=True
        )

        print(f"   Process started (PID: {process.pid})")

        # Start output logging thread
        log_thread = threading.Thread(target=log_subprocess_output, args=(process, agent_id))
        log_thread.daemon = True
        log_thread.start()

        # Wait for port to become active (max 20 seconds)
        max_wait = 20
        start_time = time.time()

        while time.time() - start_time < max_wait:
            # Check if process died
            if process.poll() is not None:
                print(f"   ✗ Process died with exit code: {process.poll()}")
                return None

            # Check if port is active
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                result = sock.connect_ex(('localhost', port))
                sock.close()

                if result == 0:
                    print(f"   ✓ Agent ready on port {port}")
                    return process
            except:
                pass

            time.sleep(0.5)

        # Timeout
        print(f"   ✗ Timeout waiting for port {port}")
        process.terminate()
        try:
            process.wait(timeout=2)
        except:
            process.kill()
        return None

    except Exception as e:
        print(f"   ✗ Launch error: {e}")
        import traceback
        traceback.print_exc()
        return None

def stop_agent_subprocess(process: subprocess.Popen, port: int):
    try:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        release_port(port)
        print(f"   ✓ Process stopped, port {port} released")
    except Exception as e:
        print(f"   Stop error: {e}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "running_agents": len(RUNNING_AGENTS)}

@app.post("/api/agents/execute")
async def execute_agent(request: ExecuteAgentRequest):
    """Execute a Python agent and return its Gradio URL"""
    try:
        agent_id = request.agent_id
        file_path = request.python_file_path
        requirements_path = request.requirements_file_path
        agent_name = request.agent_name or agent_id
        
        print(f"\n🚀 Executing agent: {agent_name} (ID: {agent_id})")
        print(f"   Python file: {file_path}")
        if requirements_path:
            print(f"   Requirements: {requirements_path}")
        
        # Check if agent already running
        if agent_id in RUNNING_AGENTS:
            port = RUNNING_AGENTS[agent_id]['port']
            gradio_url = f"http://localhost:{port}"
            print(f"   ℹ Agent already running on port {port}")
            return JSONResponse(
                status_code=200,
                content={
                    "status": "success",
                    "message": "Agent already running",
                    "agent_id": agent_id,
                    "gradio_url": gradio_url
                }
            )
        
        # Install requirements first
        if not install_requirements(requirements_path, agent_id):
            raise HTTPException(
                status_code=500,
                detail="Failed to install required dependencies. Check requirements.txt syntax."
            )
        
        # Get available port
        port = get_available_port()
        if port is None:
            raise HTTPException(
                status_code=503,
                detail="No available ports for agent execution (7860-7960 all in use)"
            )
        
        print(f"   🔌 Assigned port: {port}")
        
        # Launch subprocess
        process = launch_agent_subprocess(agent_id, file_path, port)
        
        if process is None:
            release_port(port)
            raise HTTPException(
                status_code=500,
                detail=f"Failed to launch agent. Check Python file and dependencies."
            )
        
        # Store agent info
        RUNNING_AGENTS[agent_id] = {
            "name": agent_name,
            "file_path": file_path,
            "requirements_path": requirements_path,
            "port": port,
            "process": process,
            "status": "running"
        }
        
        gradio_url = f"http://localhost:{port}"
        print(f"   ✓ Agent executing successfully")
        print(f"   🌐 Gradio URL: {gradio_url}")
        
        return JSONResponse(
            status_code=200,
            content={
                "status": "success",
                "message": "Agent executed successfully",
                "agent_id": agent_id,
                "gradio_url": gradio_url
            }
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"   ✗ Execution error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Server error: {str(e)}"
        )

@app.get("/api/agents/running")
async def get_running_agents():
    """List all running agents"""
    try:
        dead_agents = []
        for agent_id, info in RUNNING_AGENTS.items():
            if info["process"].poll() is not None:
                dead_agents.append(agent_id)

        for agent_id in dead_agents:
            info = RUNNING_AGENTS.pop(agent_id)
            release_port(info["port"])
            print(f"   ⚠ Cleaned up dead agent: {agent_id}")

        agents_list = [
            {
                "agent_id": k,
                "name": v["name"],
                "port": v["port"],
                "status": v["status"]
            }
            for k, v in RUNNING_AGENTS.items()
        ]

        return JSONResponse(
            status_code=200,
            content={
                "status": "success",
                "agents": agents_list,
                "count": len(agents_list)
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error fetching running agents: {str(e)}"
        )

@app.delete("/api/agents/{agent_id}/stop")
async def stop_agent(agent_id: str):
    """Stop and remove a running agent"""
    try:
        if agent_id not in RUNNING_AGENTS:
            raise HTTPException(
                status_code=404,
                detail=f"Agent {agent_id} not found"
            )

        print(f"\n🛑 Stopping agent: {agent_id}")
        info = RUNNING_AGENTS.pop(agent_id)
        stop_agent_subprocess(info["process"], info["port"])

        # Clean up launcher script
        launcher_path = UPLOADS_DIR / f"launcher_{agent_id}.py"
        if launcher_path.exists():
            try:
                launcher_path.unlink()
            except:
                pass

        print(f"   ✓ Agent stopped")
        return JSONResponse(
            status_code=200,
            content={
                "status": "success",
                "message": f"Agent {agent_id} stopped",
                "agent_id": agent_id
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error stopping agent: {str(e)}"
        )

@app.on_event("startup")
async def startup_event():
    """Initialize on server startup"""
    print("\n" + "="*70)
    print("🚀 AI AGENTS SERVER - WITH REQUIREMENTS INSTALLATION")
    print("="*70)
    print(f"📁 Uploads Directory: {UPLOADS_DIR}")
    print(f"🔗 Server URL: http://localhost:8000")
    print(f"🎯 Agent Port Range: {PORT_START}-{PORT_END}")
    print(f"📊 Max Concurrent Agents: {PORT_END - PORT_START}")
    print(f"📦 Requirements Installation: ENABLED")
    print("="*70)
    print("✅ Server ready to accept agent execution requests")
    print("="*70 + "\n")

@app.on_event("shutdown")
async def shutdown_event():
    """Clean up on server shutdown"""
    print("\n" + "="*70)
    print("🛑 Shutting down AI Agents Server...")
    print("="*70)
    for agent_id, info in list(RUNNING_AGENTS.items()):
        try:
            stop_agent_subprocess(info["process"], info["port"])
        except Exception as e:
            print(f"   ⚠ Error stopping {agent_id}: {e}")
    print("✓ All agents stopped and cleaned up")
    print("="*70 + "\n")

if __name__ == "__main__":
    print("\n" + "="*70)
    print("Starting AI Agents Server on http://localhost:8000")
    print("Press Ctrl+C to stop")
    print("="*70 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")