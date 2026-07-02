import os
import json
import asyncio
import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("english_coach_backend")

# Load environment variables
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")

if not GEMINI_API_KEY:
    logger.warning("GEMINI_API_KEY is not set in the environment variables.")

# Initialize FastAPI application
app = FastAPI(
    title="English Speaking & Presentation Coach Live Backend",
    description="Python FastAPI backend powered by Gemini Multimodal Live API for bidirectional, real-time voice coaching.",
    version="1.0.0"
)

# Enable CORS for the frontend app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Standard REST endpoints
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database_connected": bool(DATABASE_URL),
        "api_key_configured": bool(GEMINI_API_KEY)
    }

# Gemini Live WebSockets Bridge
# Note: In production Python, google-genai provides client.aio.live.connect() 
# which communicates with the Gemini Live WebSocket endpoint:
# wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent
# Here is the standard implementation using websockets/aiohttp or google-genai to bridge real-time PCM audio:

@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    logger.info("Client connected to Live Speech WebSocket")
    
    # Check for API key
    api_key = GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
    if not api_key:
        await websocket.send_json({"error": "GEMINI_API_KEY is missing on the server."})
        await websocket.close(code=4001)
        return

    # WebSocket connection to Gemini Live Multimodal API
    # Model: gemini-2.5-flash or gemini-2.0-flash-exp (or whichever is the live-enabled model)
    gemini_live_url = (
        "wss://generativelanguage.googleapis.com/ws/"
        "google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent"
        f"?key={api_key}"
    )

    import websockets # Ensure you have websockets installed in your local Python environment

    try:
        # Establish connection to the Gemini Live API
        async with websockets.connect(gemini_live_url) as gemini_ws:
            logger.info("Successfully connected to Google Gemini Live API")

            # 1. Send the initial setup configuration to Gemini Live
            setup_message = {
                "setup": {
                    "model": "models/gemini-2.0-flash-exp",
                    "generationConfig": {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {
                            "voiceConfig": {
                                "prebuiltVoiceConfig": {
                                    "voiceName": "Aoede" # Options: Puck, Charon, Kore, Fenrir, Aoede
                                }
                            }
                        }
                    },
                    "systemInstruction": {
                        "parts": [
                            {
                                "text": (
                                    "You are an elite, supportive, and conversational English speaking coach. "
                                    "Speak purely in spoken English. Guide the user in their presentations, "
                                    "HR interview simulation, or colleague chat. "
                                    "Give helpful, concise coaching on pronunciation, fluency, and syntax when they ask, "
                                    "but otherwise behave naturally in the requested scenario."
                                )
                            }
                        ]
                    }
                }
            }
            await gemini_ws.send(json.dumps(setup_message))
            logger.info("Sent Live API setup configuration")

            # Helper tasks to run concurrently:
            # - Task A: Read audio/control data from Client and forward to Gemini
            # - Task B: Read response (audio/text) from Gemini and forward to Client

            async def client_to_gemini():
                try:
                    while True:
                        # Receive message from client browser
                        message_str = await websocket.receive_text()
                        data = json.loads(message_str)

                        # Handle raw PCM 16kHz audio chunks from browser
                        if "audio" in data:
                            audio_chunk_b64 = data["audio"]
                            
                            # Build the real-time input format for Gemini Live
                            realtime_input = {
                                "realtimeInput": {
                                    "mediaChunks": [
                                        {
                                            "mimeType": "audio/pcm;rate=16000",
                                            "data": audio_chunk_b64
                                        }
                                    ]
                                }
                            }
                            await gemini_ws.send(json.dumps(realtime_input))
                        
                        elif "text" in data:
                            # If client sends text instruction or typing
                            text_input = {
                                "realtimeInput": {
                                    "text": data["text"]
                                }
                            }
                            await gemini_ws.send(json.dumps(text_input))
                            
                except WebSocketDisconnect:
                    logger.info("Client browser disconnected from client_to_gemini loop")
                except Exception as e:
                    logger.error(f"Error forwarding client to Gemini: {e}")

            async def gemini_to_client():
                try:
                    async for response_str in gemini_ws:
                        response_data = json.loads(response_str)

                        # Extract audio/text components returned by the Gemini Live API
                        server_content = response_data.get("serverContent")
                        if server_content:
                            # Check for interrupted flag (when user starts speaking before Gemini is finished)
                            if server_content.get("interrupted"):
                                await websocket.send_json({"interrupted": True})
                                continue

                            model_turn = server_content.get("modelTurn")
                            if model_turn:
                                parts = model_turn.get("parts", [])
                                for part in parts:
                                    # Forward the inline 24kHz PCM audio data to the frontend
                                    inline_data = part.get("inlineData")
                                    if inline_data and "audio/" in inline_data.get("mimeType", ""):
                                        await websocket.send_json({
                                            "audio": inline_data["data"]
                                        })
                                    # Forward transcription text if enabled or included
                                    elif part.get("text"):
                                        await websocket.send_json({
                                            "text": part["text"]
                                        })
                except Exception as e:
                    logger.error(f"Error forwarding Gemini response to client: {e}")

            # Run client-to-Gemini and Gemini-to-client loops simultaneously
            await asyncio.gather(
                client_to_gemini(),
                gemini_to_client()
            )

    except ConnectionRefusedError:
        logger.error("Could not connect to Gemini Live endpoint. Refused.")
        await websocket.send_json({"error": "Gemini Live API connection refused."})
    except Exception as e:
        logger.error(f"WebSocket session error: {e}")
        try:
            await websocket.send_json({"error": f"Live Session Error: {str(e)}"})
        except:
            pass
    finally:
        logger.info("Live Speech WebSocket session closed")
        try:
            await websocket.close()
        except:
            pass

if __name__ == "__main__":
    import uvicorn
    # Bind to port 3000 to adhere to external ingress constraints
    uvicorn.run(app, host="0.0.0.0", port=3000)
