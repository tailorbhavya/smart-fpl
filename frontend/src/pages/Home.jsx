import { useState } from "react";
import FeatureCard from "../components/FeatureCard.jsx";

// Placeholder cards only. None of these features exist yet.
const FEATURES = [
  {
    title: "Player Analytics",
    description: "Compare players and see the numbers behind their form.",
    to: "/players",
  },
  {
    title: "Fixture Intelligence",
    description: "Understand upcoming fixtures before you plan your transfers.",
  },
  {
    title: "Team Review",
    description: "Get a clear review of your squad's strengths and weak spots.",
  },
  {
    title: "Transfer Insights",
    description: "Make transfer decisions with data instead of guesswork.",
  },
];

const PLAYERS = [
  "/bruno.png",
  "/palmer.png",
  "/haaland.png",
  "/vandijk.png",
  "/saka.png",
];
                                 
export default function Home() {
   
  const [player] = useState(
    () => PLAYERS[Math.floor(Math.random() * PLAYERS.length)]
  );

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-text">
          <h1>Fantasy Premier League intelligence, simplified.</h1>
          <p>
            Smart FPL will bring player stats, fixtures and squad reviews into one
            place so every gameweek decision is easier to make.
          </p>
        </div>
        <div className="hero-player">
          <img src={player} alt="Premier League player"/>
        </div>
      </section>

      <section id="features" className="features">
        <h2>Here&apos;s what you can do</h2>
        <div className="grid">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>
    </div>
  );
}