async function generatePaidSinhalaVoice({ text, voiceId, speed, pitch, style }) {
  const user = firebase.auth().currentUser;
  if (!user) {
    alert("කරුණාකර පළමුව Login වන්න.");
    return;
  }

  const idToken = await user.getIdToken();
  const FUNCTION_URL =
    "https://asia-southeast1-YOUR_PROJECT_ID.cloudfunctions.net/generateSinhalaVoice";

  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ text, voiceId, speed, pitch, style }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to generate voice");
  }

  // Base64 MP3 Audio -> Blob / Audio Player / Download Link
  const byteCharacters = atob(data.audioBase64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const audioBlob = new Blob([new Uint8Array(byteNumbers)], {
    type: "audio/mpeg",
  });
  const audioUrl = URL.createObjectURL(audioBlob);

  return {
    audioUrl,
    audioBlob,
    remainingCredits: data.remainingCredits,
  };
}