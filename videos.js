// Add one object per demonstration. Supported sources: YouTube, Vimeo, or a local MP4 path.
// For local clips, copy the file into ./videos/ and use a source such as "videos/can-lab-demo.mp4".
// Optional: add a poster image so the card shows a frame before playback, e.g. poster: "videos/can-lab-demo.jpg".
// Example:
// { title: "CAN Gateway Lab", project: "Automotive Security", description: "A short walkthrough of the virtual CAN setup.", source: "https://youtu.be/VIDEO_ID" }
window.portfolioVideos = [
  {
    title: "Turning Obsidian into a complete OSINT tool",
    project: "OSINT automation",
    description: "A demonstration of one of our solutions that turns Obsidian into a single, unified analysis tool.",
    source: "videos/ChatbotIntegration.mp4"
  },
  {
    title: "Integrating Blender with ICSim",
    project: "Automotive cybersecurity virtual lab",
    description: "Blender connected to a virtual CAN bus on Linux with ICSim, used to simulate and visualize different attacks.",
    source: "videos/BlenderIntegration.mp4"
  },
  {
    title: "A custom SIEM desktop app with a local chatbot",
    project: "AI-based SIEM for embedded systems",
    description: "A custom SIEM for embedded systems that runs a lightweight AI model on a Raspberry Pi.",
    source: "videos/CustomSIEMIntegrationWithChatbot.mp4"
  }
];
