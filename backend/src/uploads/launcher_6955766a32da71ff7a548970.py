import sys
import importlib.util
from pathlib import Path
import traceback

try:
    # Use raw string or forward slashes - FIXED!
    file_path = Path(r"D:\previous\Projects\AI_agents\backend\src\uploads\6955766a32da71ff7a548970.py")

    if not file_path.exists():
        print(f"ERROR: File not found: {file_path}")
        sys.exit(1)

    print(f"Loading agent from: {file_path}")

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
        print(f"Available attributes: {[x for x in dir(module) if not x.startswith('_')]}")
        sys.exit(1)

    if not interface:
        print("ERROR: Interface is None")
        sys.exit(1)

    print(f"Launching Gradio on port 7861...")
    interface.launch(
        server_name="0.0.0.0",
        server_port=7861,
        share=False,
        quiet=False,
        show_error=True
    )

except Exception as e:
    print(f"FATAL ERROR: {e}")
    traceback.print_exc()
    sys.exit(1)
