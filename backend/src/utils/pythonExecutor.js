/**
 * Python Agent Executor
 * Spawns Python processes and captures output for agents
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Execute a Python agent with given parameters
 * @param {string} scriptPath - Path to Python script
 * @param {object} params - Execution parameters
 * @param {number} timeout - Timeout in milliseconds (default: 30000)
 * @returns {Promise} Result with output and status
 */
export const executePythonAgent = (scriptPath, params, timeout = 30000) => {
  return new Promise((resolve, reject) => {
    try {
      // Prepare JSON input for Python script
      const input = JSON.stringify(params);

      // Spawn Python process
      const pythonProcess = spawn('python', [
        scriptPath,
        '--input',
        input
      ]);

      let output = '';
      let errorOutput = '';
      let timedOut = false;

      // Capture stdout
      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      // Capture stderr
      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.error('Python stderr:', data.toString());
      });

      // Handle process exit
      pythonProcess.on('close', (code) => {
        if (timedOut) return;

        if (code !== 0) {
          reject({
            message: 'Python execution failed',
            code,
            error: errorOutput || 'Unknown error'
          });
          return;
        }

        try {
          // Try to parse output as JSON
          const parsedOutput = JSON.parse(output);
          resolve({
            success: true,
            output: parsedOutput.result || parsedOutput,
            raw: output
          });
        } catch (parseError) {
          // If not JSON, return as plain text
          resolve({
            success: true,
            output: output || 'Agent executed successfully',
            raw: output
          });
        }
      });

      // Handle process errors
      pythonProcess.on('error', (err) => {
        reject({
          message: 'Failed to start Python process',
          error: err.message
        });
      });

      // Set timeout
      const timeoutId = setTimeout(() => {
        timedOut = true;
        pythonProcess.kill();
        reject({
          message: 'Agent execution timeout',
          code: 'TIMEOUT'
        });
      }, timeout);

      // Clear timeout when process closes
      pythonProcess.on('close', () => clearTimeout(timeoutId));

    } catch (error) {
      reject({
        message: 'Error executing Python agent',
        error: error.message
      });
    }
  });
};

/**
 * Execute Education agent with a prompt
 * @param {string} prompt - User prompt
 * @param {string} provider - LLM provider (openai, google, anthropic)
 * @param {string} apiKey - API key for the LLM provider
 * @returns {Promise} Result with agent output
 */
export const executeEducationAgent = (prompt, provider, apiKey) => {
  const scriptPath = path.resolve(
    __dirname,
    '../../uploads/Education_assistant.py'
  );

  return executePythonAgent(scriptPath, {
    mode: 'execute',
    prompt,
    provider,
    api_key: apiKey,
    timeout: 60000
  }, 60000);
};
