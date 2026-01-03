"""
medical_gui.py - Medical Report AI Agent
Production-ready medical report analyzer with streaming support
Compatible with Gradio 4.x, 5.x, and 6.x
"""

import gradio as gr
import logging
import traceback
from typing import Generator

try:
    import PyPDF2
except ImportError:
    PyPDF2 = None
    print("WARNING: PyPDF2 not installed. Install with: pip install PyPDF2")

try:
    import google.generativeai as genai
except ImportError:
    genai = None
    print("WARNING: google-generativeai not installed. Install with: pip install google-generativeai")

try:
    from openai import OpenAI
except ImportError:
    OpenAI = None
    print("WARNING: openai not installed. Install with: pip install openai")

try:
    import anthropic
except ImportError:
    anthropic = None
    print("WARNING: anthropic not installed. Install with: pip install anthropic")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MedicalAIAgent:
    def __init__(self, api_key: str, provider: str = "google"):
        self.api_key = api_key
        self.provider = provider.lower()
        self.report_text = ""
        self.client = None
        self._initialize_client()

    def _initialize_client(self):
        """Initialize AI client with error handling"""
        try:
            if self.provider == "google":
                if not genai:
                    raise ImportError("google-generativeai not installed. Run: pip install google-generativeai")
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel('gemini-2.5-flash')
                logger.info("Google Gemini initialized successfully")

            elif self.provider == "openai":
                if not OpenAI:
                    raise ImportError("openai not installed. Run: pip install openai")
                self.client = OpenAI(api_key=self.api_key)
                logger.info("OpenAI initialized successfully")

            elif self.provider == "anthropic":
                if not anthropic:
                    raise ImportError("anthropic not installed. Run: pip install anthropic")
                self.client = anthropic.Anthropic(api_key=self.api_key)
                logger.info("Anthropic initialized successfully")
            else:
                raise ValueError(f"Unknown provider: {self.provider}")

        except Exception as e:
            logger.error(f"Client initialization failed: {e}")
            raise

    def set_report(self, text: str):
        """Set the medical report text"""
        self.report_text = text
        logger.info(f"Report set: {len(text)} characters")

    def query_stream(self, question: str) -> Generator[str, None, None]:
        """Stream response for better UX and complete output"""
        if not self.report_text:
            yield "⚠️ Please upload a medical report first"
            return

        if not question or len(question.strip()) < 3:
            yield "⚠️ Please enter a valid question"
            return

        try:
            excerpt = self.report_text[:5000]
            prompt = f"""You are a medical report analysis assistant. Analyze this medical report and answer the question comprehensively.

MEDICAL REPORT:
{excerpt}

QUESTION: {question}

Provide a detailed, clear answer with:
- Main findings
- Specific values and their significance
- Any abnormalities or concerns
- Complete all sections without truncation

Important: Provide your FULL response. Do not stop mid-sentence.

Do NOT give medical advice or diagnosis - only report analysis."""

            full_response = ""

            if self.provider == "google":
                try:
                    response = self.client.generate_content(
                        prompt,
                        generation_config=genai.types.GenerationConfig(
                            temperature=0.7,
                            max_output_tokens=8192,
                            top_p=0.95,
                            top_k=40
                        ),
                        stream=True,
                        safety_settings=[
                            {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                            {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                            {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                            {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"}
                        ]
                    )

                    for chunk in response:
                        if hasattr(chunk, 'text') and chunk.text:
                            full_response += chunk.text
                            yield full_response

                except Exception as e:
                    logger.error(f"Gemini streaming error: {e}")
                    yield f"❌ Gemini Error: {str(e)}"
                    return

            elif self.provider == "openai":
                try:
                    response = self.client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=[{"role": "user", "content": prompt}],
                        max_tokens=4096,
                        temperature=0.7,
                        stream=True
                    )

                    for chunk in response:
                        if chunk.choices[0].delta.content:
                            full_response += chunk.choices[0].delta.content
                            yield full_response

                except Exception as e:
                    logger.error(f"OpenAI streaming error: {e}")
                    yield f"❌ OpenAI Error: {str(e)}"
                    return

            elif self.provider == "anthropic":
                try:
                    with self.client.messages.stream(
                        model="claude-3-5-haiku-20241022",
                        max_tokens=4096,
                        temperature=0.7,
                        messages=[{"role": "user", "content": prompt}]
                    ) as stream:
                        for text in stream.text_stream:
                            full_response += text
                            yield full_response

                except Exception as e:
                    logger.error(f"Anthropic streaming error: {e}")
                    yield f"❌ Anthropic Error: {str(e)}"
                    return

            if not full_response:
                yield "❌ No response generated. Please try again."

        except Exception as e:
            logger.error(f"Query error: {e}\n{traceback.format_exc()}")
            yield f"❌ Error: {str(e)}"


def extract_pdf(path: str) -> str:
    """Extract text from PDF with better error handling"""
    if not PyPDF2:
        raise ImportError("PyPDF2 not installed. Run: pip install PyPDF2")

    try:
        with open(path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            text = ""
            num_pages = min(10, len(reader.pages))
            logger.info(f"Extracting from {num_pages} pages")

            for i in range(num_pages):
                try:
                    page_text = reader.pages[i].extract_text()
                    if page_text:
                        text += page_text + "\n\n"
                except Exception as e:
                    logger.warning(f"Failed to extract page {i}: {e}")
                    continue

            if not text.strip():
                raise ValueError("No text could be extracted from PDF")

            return text[:20000].strip()

    except Exception as e:
        logger.error(f"PDF extraction error: {e}")
        raise


# Global state
agent = None
report = ""


def init(api_key: str, provider: str):
    """Initialize the AI agent"""
    global agent

    try:
        if not api_key or len(api_key.strip()) < 10:
            return "❌ Invalid API key. Please enter a valid API key."

        if provider == "google" and not genai:
            return "❌ Google Generative AI not installed. Run: pip install google-generativeai"
        elif provider == "openai" and not OpenAI:
            return "❌ OpenAI not installed. Run: pip install openai"
        elif provider == "anthropic" and not anthropic:
            return "❌ Anthropic not installed. Run: pip install anthropic"

        agent = MedicalAIAgent(api_key.strip(), provider)
        return f"✅ Success! {provider.upper()} initialized and ready to analyze reports."

    except Exception as e:
        logger.error(f"Initialization error: {e}\n{traceback.format_exc()}")
        return f"❌ Initialization failed: {str(e)}"


def upload(file):
    """Upload and process medical report"""
    global agent, report

    try:
        if not file:
            return "❌ No file uploaded"

        if not agent:
            return "❌ Please initialize the agent first (Step 1)"

        if not PyPDF2:
            return "❌ PyPDF2 not installed. Run: pip install PyPDF2"

        logger.info(f"Processing file: {file.name}")
        text = extract_pdf(file.name)

        if not text or len(text) < 20:
            return "❌ No readable text found in PDF. Ensure your PDF contains selectable text (not scanned images)."

        report = text
        agent.set_report(text)

        words = len(text.split())
        lines = text.count('\n')

        return f"""✅ Report loaded successfully!

📊 Statistics:
• Characters: {len(text):,}
• Words: {words:,}
• Lines: {lines:,}

🎯 Ready for analysis! Ask your questions below."""

    except Exception as e:
        logger.error(f"Upload error: {e}\n{traceback.format_exc()}")
        return f"❌ Upload failed: {str(e)}"


def ask_question(question: str):
    """Ask a question about the medical report with streaming"""
    global agent, report

    try:
        if not agent:
            yield "❌ Please initialize the agent first (Step 1)"
            return

        if not report:
            yield "❌ Please upload a medical report first (Step 2)"
            return

        if not question or len(question.strip()) < 3:
            yield "❌ Question too short. Please ask a specific question."
            return

        logger.info(f"Processing question: {question[:50]}...")
        for response_chunk in agent.query_stream(question.strip()):
            yield response_chunk

    except Exception as e:
        logger.error(f"Ask error: {e}\n{traceback.format_exc()}")
        yield f"❌ Error processing question: {str(e)}"


def create_gradio_interface():
    """Create Gradio interface compatible with all versions"""

    # Gradio 6.x compatible - NO theme/css in Blocks constructor
    with gr.Blocks(title="Medical AI Assistant") as demo:

        gr.Markdown("""
        # 🏥 Medical Report AI Assistant
        ### Fast, Secure Medical Report Analysis Powered by AI

        Upload your medical report (PDF) and get instant, detailed insights.
        """)

        with gr.Row():
            with gr.Column(scale=1):
                gr.Markdown("### 1️⃣ Initialize AI Agent")

                api_key = gr.Textbox(
                    label="API Key",
                    type="password",
                    placeholder="Enter your API key here",
                    lines=1
                )

                provider = gr.Radio(
                    choices=["google", "openai", "anthropic"],
                    value="google",
                    label="Select AI Provider"
                )

                init_btn = gr.Button("🚀 Initialize Agent", variant="primary", size="lg")
                init_out = gr.Textbox(label="Status", lines=3, interactive=False)

                gr.Markdown("---")
                gr.Markdown("### 2️⃣ Upload Medical Report")

                file_in = gr.File(
                    label="Upload PDF Report",
                    file_types=[".pdf"],
                    file_count="single"
                )

                upload_out = gr.Textbox(label="Upload Status", lines=7, interactive=False)

            with gr.Column(scale=2):
                gr.Markdown("### 3️⃣ Ask Questions")

                question = gr.Textbox(
                    label="Your Question",
                    lines=3,
                    placeholder="Example: What are the main findings in my report?"
                )

                ask_btn = gr.Button("💬 Get AI Analysis", variant="primary", size="lg")

                # NO show_copy_button parameter - fully compatible
                answer = gr.Textbox(
                    label="AI Analysis & Answer",
                    lines=16,
                    interactive=False
                )

                gr.Markdown("**💡 Quick Question Templates:**")
                with gr.Row():
                    q1_btn = gr.Button("📋 Main findings", size="sm")
                    q2_btn = gr.Button("⚠️ Abnormal values", size="sm")
                    q3_btn = gr.Button("📊 All test results", size="sm")
                    q4_btn = gr.Button("🔍 Complete analysis", size="sm")

        gr.Markdown("""
        ---
        ### ⚕️ Important Medical Disclaimer

        ⚠️ **This tool is for informational and educational purposes only.**
        - It does NOT provide medical advice, diagnosis, or treatment
        - Always consult qualified healthcare professionals for medical decisions
        - Do not use this tool for medical emergencies

        ### 🔒 Privacy & Security

        ✅ Your data is processed securely  
        ✅ Reports are not stored on our servers  
        ✅ Use your own API keys for maximum privacy  
        ✅ All processing happens in real-time

        ### 📚 Supported AI Providers

        - **Google Gemini**: Fast and accurate medical text analysis
        - **OpenAI GPT-4**: Advanced reasoning capabilities
        - **Anthropic Claude**: Detailed and nuanced responses
        """)

        # Event handlers
        init_btn.click(fn=init, inputs=[api_key, provider], outputs=init_out)
        file_in.upload(fn=upload, inputs=file_in, outputs=upload_out)
        ask_btn.click(fn=ask_question, inputs=question, outputs=answer)
        question.submit(fn=ask_question, inputs=question, outputs=answer)

        # Quick questions
        q1_btn.click(
            fn=lambda: "What are the main findings in my medical report? Provide a comprehensive summary.",
            outputs=question
        )
        q2_btn.click(
            fn=lambda: "Are there any abnormal or concerning values in my report? List each one with explanation.",
            outputs=question
        )
        q3_btn.click(
            fn=lambda: "Summarize all test results with their values, normal ranges, and what they indicate.",
            outputs=question
        )
        q4_btn.click(
            fn=lambda: "Provide a detailed, complete analysis of this entire medical report including all significant findings, test results, and observations.",
            outputs=question
        )

    return demo


# Create the app
demo = create_gradio_interface()

if __name__ == "__main__":
    print("=" * 60)
    print("🏥 Medical Report AI Assistant")
    print("=" * 60)
    print(f"Gradio version: {gr.__version__}")
    print("Starting server...")
    print()

    try:
        # Gradio 6.x compatible launch - theme and CSS can be passed here if needed
        demo.launch(
            server_name="0.0.0.0",
            server_port=7860,
            share=False,
            show_error=True
        )

    except Exception as e:
        print(f"❌ Launch failed: {e}")
        print(traceback.format_exc())