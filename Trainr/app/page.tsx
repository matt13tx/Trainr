"use client";

import { FormEvent, useState } from "react";

export default function Home() {
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [goal, setGoal] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setAnswer("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(age),
          weight: Number(weight),
          height: Number(height),
          goal,
          question,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      setAnswer(data.answer);
    } catch {
      setError("Failed to reach the coach. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Trainr</h1>
      <p className="subtitle">Profile in → Question in → AI coach response out.</p>

      <form onSubmit={handleSubmit}>
        <label>
          Age
          <input
            type="number"
            min={1}
            max={120}
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </label>

        <label>
          Weight (lbs)
          <input
            type="number"
            min={1}
            required
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>

        <label>
          Height (inches)
          <input
            type="number"
            min={1}
            required
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </label>

        <label>
          Fitness goal
          <select required value={goal} onChange={(e) => setGoal(e.target.value)}>
            <option value="">Select a goal</option>
            <option value="lose weight">Lose weight</option>
            <option value="build muscle">Build muscle</option>
            <option value="improve endurance">Improve endurance</option>
            <option value="general fitness">General fitness</option>
          </select>
        </label>

        <label>
          Your question
          <textarea
            required
            placeholder="e.g. How many days per week should I lift?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Asking coach..." : "Get coaching"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {answer && (
        <div className="response">
          <h2>Coach response</h2>
          <p>{answer}</p>
        </div>
      )}
    </main>
  );
}
