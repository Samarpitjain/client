import React from "react";
import { useNavigate } from "react-router-dom";
import HomeBg from "./assets/backgrounds/home-screen.jpg";

function Home() {
  const navigate = useNavigate();

  const handlePlayFriend = () => {
    // Generate a random room ID for example
    const roomId = Math.random().toString(36).substring(2, 8);
    navigate(`/game/${roomId}`);
  };

  const handlePlayStranger = () => {
    // For now, use a dummy room
    navigate(`/game/stranger`);
  };

  return (
    <div
      style={{
        backgroundImage: `url(${HomeBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{
        background: "rgba(0,0,0,0.4)",
        padding: "40px",
        borderRadius: "20px",
      }}>
        <h1 style={{ color: "#fff", fontSize: "3rem", letterSpacing: "2px" }}>
          ROCK PAPER SCISSORS
        </h1>
        <button onClick={handlePlayFriend}>Play With Friend</button>
        <button onClick={handlePlayStranger} style={{ marginLeft: "20px" }}>Play With Stranger</button>
      </div>
    </div>
  );
}
export default Home;
