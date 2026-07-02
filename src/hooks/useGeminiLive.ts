import { useState, useEffect, useRef } from "react";

export function useGeminiLive() {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Buffer conversion functions
  const floatTo16BitPCM = (input: Float32Array): ArrayBuffer => {
    const buffer = new ArrayBuffer(input.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < input.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, input[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return buffer;
  };

  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  const stopAllAudio = () => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch (e) {
        // Already stopped or not started
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const playAudioChunk = (base64Audio: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const buffer = base64ToArrayBuffer(base64Audio);
    const view = new DataView(buffer);
    const numSamples = buffer.byteLength / 2;
    const floatData = new Float32Array(numSamples);
    
    for (let i = 0; i < numSamples; i++) {
      const intSample = view.getInt16(i * 2, true);
      floatData[i] = intSample / 32768;
    }

    const audioBuffer = ctx.createBuffer(1, numSamples, 24000);
    audioBuffer.copyToChannel(floatData, 0);

    const sourceNode = ctx.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.connect(ctx.destination);

    activeSourcesRef.current.add(sourceNode);
    sourceNode.onended = () => {
      activeSourcesRef.current.delete(sourceNode);
    };

    const currentTime = ctx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime + 0.05;
    }
    sourceNode.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
  };

  const startSession = async (sessionType = "default", topic = "", role = "") => {
    if (isActive) return;
    setStatus("connecting");
    setError(null);

    try {
      // 1. Establish WebSocket Connection
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const queryParams = `?sessionType=${encodeURIComponent(sessionType)}&topic=${encodeURIComponent(topic)}&role=${encodeURIComponent(role)}`;
      const wsUrl = `${protocol}//${window.location.host}/ws/live${queryParams}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // 2. Initialize Audio Elements
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      ws.onopen = async () => {
        setStatus("connected");
        setIsActive(true);

        try {
          // 3. Request microphone access & start processor
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamRef.current = stream;

          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;

          source.connect(processor);
          processor.connect(inputCtx.destination);

          processor.onaudioprocess = (e) => {
            if (ws.readyState === WebSocket.OPEN) {
              const base64 = arrayBufferToBase64(floatTo16BitPCM(e.inputBuffer.getChannelData(0)));
              ws.send(JSON.stringify({ audio: base64 }));
            }
          };
        } catch (err: any) {
          console.error("Microphone access error:", err);
          setError("Microphone access denied. Please ensure microphone permissions are granted.");
          stopSession();
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.error) {
            setError(msg.error);
            stopSession();
          }
          if (msg.audio) {
            playAudioChunk(msg.audio);
          }
          if (msg.interrupted) {
            stopAllAudio();
          }
        } catch (e) {
          console.error("WebSocket message parsing error:", e);
        }
      };

      ws.onerror = () => {
        setError("WebSocket connection failed.");
        stopSession();
      };

      ws.onclose = () => {
        setStatus("disconnected");
        setIsActive(false);
      };

    } catch (err: any) {
      console.error("Live session setup error:", err);
      setError(err.message || "Failed to start live speech session.");
      setStatus("error");
      setIsActive(false);
    }
  };

  const stopSession = () => {
    stopAllAudio();

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }

    setIsActive(false);
    setStatus("disconnected");
  };

  const sendText = (text: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text }));
    }
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return {
    isActive,
    status,
    error,
    startSession,
    stopSession,
    sendText,
  };
}
