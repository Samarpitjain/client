import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import GameBg from "./assets/backgrounds/game-screen.jpg";
import RockHand from "./assets/hands/Right-Rock.jpg";
import PaperHand from "./assets/hands/left-paper.jpg";
import ScissorHand from "./assets/hands/left-scissor.jpg";
import WinBoard from "./assets/result/win-board.jpg";
import LoseText from "./assets/result/lose-text.jpg";

const HANDS = [
  { name: "rock", img: RockHand },
  { name: "paper", img: PaperHand },
  { name: "scissors", img: ScissorHand }
];
const SERVER_URL = "http://localhost:4000";
const WIN_SCORE = 3;

function GameRoom() {
  const { roomId } = useParams();
  const socketRef = useRef();
  const [myID, setMyID] = useState(null);
  const myIdxRef = useRef(0);
  const [selected, setSelected] = useState(null);
  const [opponentMove, setOpponentMove] = useState(null);
  const [waiting, setWaiting] = useState(true);
  const [score, setScore] = useState([0, 0]);
  const [roundResult, setRoundResult] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [youWon, setYouWon] = useState(false);

  useEffect(() => {
    socketRef.current = io(SERVER_URL);

    socketRef.current.on("connect", () => {
      setMyID(socketRef.current.id);
    });

    socketRef.current.emit("join-room", { roomId });

    socketRef.current.on("players", (playerList) => {
      setWaiting(playerList.length < 2);
      // set index
      if (playerList.length === 2 && myID) {
        myIdxRef.current = (myID === playerList[0]) ? 0 : 1;
      }
    });

    socketRef.current.on("start-game", () => setWaiting(false));

    socketRef.current.on("round-result", ({ moves, scores, outcome }) => {
      const idx = myIdxRef.current;
      setOpponentMove(moves[1 - idx]);
      setScore(scores);
      setRoundResult(outcome);
      if (scores[idx] === WIN_SCORE || scores[1 - idx] === WIN_SCORE) {
        setTimeout(() => {
          setGameOver(true);
          setYouWon(scores[idx] === WIN_SCORE);
        }, 1000);
      }
      setTimeout(() => {
        setSelected(null);
        setOpponentMove(null);
        setRoundResult(null);
      }, 1500);
    });

    return () => { if (socketRef.current) socketRef.current.disconnect(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const playMove = (hand) => {
    setSelected(hand);
    socketRef.current.emit("move", { roomId, hand });
  };

  const getResultText = () => {
    if (roundResult === null) return "";
    if (roundResult === 0) return "Draw!";
    const idx = myIdxRef.current;
    if ((roundResult === 1 && idx === 0) || (roundResult === 2 && idx === 1))
      return "You Win!";
    if ((roundResult === 2 && idx === 0) || (roundResult === 1 && idx === 1))
      return "You Lose!";
    return "";
  };

  // ...Your render/UI code is unchanged from before

  // Game Over Screen and main UI (as before)
  if (gameOver) {
    return (
      <div
        style={{
          backgroundImage: `url(${GameBg})`,
          backgroundSize: "cover",
          minHeight: "100vh",
          width: "100vw",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff"
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.65)",
            padding: "40px",
            borderRadius: "20px",
            textAlign: "center"
          }}
        >
          <img
            src={youWon ? WinBoard : LoseText}
            alt={youWon ? "You Win" : "You Lose"}
            style={{ width: 280, margin: "16px auto" }}
          />
          <h2>{youWon ? "Congratulations! You Won the Game!" : "You Lose! Try Again!"}</h2>
          <button
            onClick={() => window.location.reload()}
            style={{
              margin: "14px 10px 0 0",
              padding: "10px 30px",
              fontSize: "1.2rem"
            }}
          >
            Play Again
          </button>
          <button
            onClick={() => window.location.href = "/"}
            style={{
              margin: "14px 0 0 10px",
              padding: "10px 30px",
              fontSize: "1.2rem"
            }}
          >
            Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundImage: `url(${GameBg})`,
        backgroundSize: "cover",
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff"
      }}
    >
      <div
        style={{
          background: "rgba(0,0,0,0.6)",
          padding: "32px",
          borderRadius: "15px",
          textAlign: "center",
          minWidth: "75vw",
          maxWidth: 800
        }}
      >
        <h2>Room: {roomId}</h2>
        {waiting ? (
          <h3>Waiting for opponent to connect...</h3>
        ) : (
          <>
            <div style={{ margin: "24px 0" }}>
              <b>
                Score: You {score[myIdxRef.current]} - Opponent {score[1 - myIdxRef.current]}
              </b>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div>
                <h3>You</h3>
                <div>
                  {selected
                    ? <img src={HANDS.find(h => h.name === selected).img} alt={selected} style={{ width: 120, margin: "1rem" }} />
                    : <span>Select your move! ↓</span>}
                </div>
                <div style={{ marginTop: 16 }}>
                  {HANDS.map((h) => (
                    <button
                      key={h.name}
                      onClick={() => playMove(h.name)}
                      disabled={selected !== null}
                      style={{
                        background: selected === h.name ? "#ffe564" : "#fff",
                        border: "2px solid #fff",
                        margin: "0 6px",
                        borderRadius: "12px",
                        cursor: "pointer"
                      }}
                    >
                      <img src={h.img} alt={h.name} style={{ width: 60 }} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3>VS</h3>
              </div>
              <div>
                <h3>Opponent</h3>
                <div>
                  {opponentMove
                    ? <img src={HANDS.find(h => h.name === opponentMove).img} alt="Opponent" style={{ width: 120, margin: "1rem" }} />
                    : <span>Waiting...</span>
                  }
                </div>
              </div>
            </div>
            <div style={{ fontSize: "2rem", marginTop: 22, color: "#ffe564" }}>{getResultText()}</div>
          </>
        )}
      </div>
    </div>
  );
}

export default GameRoom;
