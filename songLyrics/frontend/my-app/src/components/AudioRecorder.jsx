

import { useState, useRef } from "react";

const AudioRecorder = () => {
  const [recording, setRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: {
    echoCancellation: false,
    noiseSuppression: false,
    sampleRate: 44100
  } });
    mediaRecorderRef.current = new MediaRecorder(stream);

    audioChunks.current = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunks.current.push(event.data);
    
    };

    mediaRecorderRef.current.onstop = handleStop;

    mediaRecorderRef.current.start();
    setRecording(true);

    // Auto stop after 6 seconds
    setTimeout(() => stopRecording(), 10000);
  
  };

  const stopRecording = () => {
  
    mediaRecorderRef.current.stop();
  
    setRecording(false);
  
  };

  const handleStop = async () => {
    const audioBlob = new Blob(audioChunks.current, { type: "audio/wav" });

    const formData = new FormData();
    formData.append("audio", audioBlob);

    const res = await fetch("http://localhost:5000/recognize", {
      
      method: "POST",
      
      body: formData,
   
    });

    const data = await res.json();
    console.log(data)
    setVideoUrl(data.video);
    


  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>🎤 Hum a Vijay Song</h2>

      <button onClick={startRecording} disabled={recording}>
        {recording ? "Recording..." : "Start Singing"}
      </button>

      {videoUrl && (
        <div style={{ marginTop: "20px" }}>
          <iframe
           allow="autoplay"
            width="400"
            height="250"
            src={`${videoUrl}?autoplay=1&mute=0`}
            title="Dance Video"
            allowFullScreen
          ></iframe>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;