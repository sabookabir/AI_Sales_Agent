import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Pricing per 1M tokens (approximate USD)
PRICING = {
    "llama-3.1-8b-instant": {"input": 0.05, "output": 0.08},
    "mixtral-8x7b-32768": {"input": 0.27, "output": 0.27},
    "llama-3.3-70b-versatile": {"input": 0.59, "output": 0.79},
}

def get_groq_completion(prompt: str, system_message: str, model: str = "llama-3.1-8b-instant", temperature: float = 0.5, history: list = None):
    try:
        messages = [{"role": "system", "content": system_message}]
        if history:
            messages.extend(history)
        messages.append({"role": "user", "content": prompt})
        
        completion = groq_client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
            max_tokens=1024,
        )
        content = completion.choices[0].message.content
        usage = completion.usage
        input_tokens = usage.prompt_tokens
        output_tokens = usage.completion_tokens
        
        # Calculate cost
        pricing = PRICING.get(model, {"input": 0, "output": 0})
        cost = (input_tokens / 1_000_000) * pricing["input"] + (output_tokens / 1_000_000) * pricing["output"]
        
        return {
            "content": content,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "cost_usd": cost
        }
    except Exception as e:
        print(f"Groq API Error: {e}")
        # Simplistic fallback could go here
        return {
            "content": f"Error: {str(e)}",
            "input_tokens": 0,
            "output_tokens": 0,
            "cost_usd": 0.0
        }
