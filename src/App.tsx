import { useEffect, useState } from "react";
import "./App.css";

type Flashcard = {
  question: string;
  answer: string;
};

type Deck = {
  id: string;
  title: string;
  mainQuestion: string;
  cards: Flashcard[];
};

function App() {
  const [score, setScore] = useState(0);
  const [title, setTitle] = useState("");
  const [mainQuestion, setMainQuestion] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [decks, setDecks] = useState<Deck[]>(() => {
    const saved = localStorage.getItem("decks");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const activeDeck = decks.find((d) => d.id === activeDeckId);

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [isCreatingDeck, setIsCreatingDeck] = useState(false);

  const [isAddingCard, setIsAddingCard] = useState(false);

  const [originalLength, setOriginalLength] = useState<number | null>(null);

  const currentCard = activeDeck?.cards[index];

  useEffect(() => {
    localStorage.setItem("decks", JSON.stringify(decks));
  }, [decks]);

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !mainQuestion) return;

    const newDeck: Deck = {
      id: crypto.randomUUID(),
      title,
      mainQuestion,
      cards: [],
    };

    setDecks((prev) => [...prev, newDeck]);
    setActiveDeckId(newDeck.id);
    setOriginalLength(0);

    setTitle("");
    setMainQuestion("");
    setIsCreatingDeck(false);
  };

  const addCard = () => {
    if (!activeDeck || !question || !answer) return;

    const updatedDecks = decks.map((deck) => {
      if (deck.id !== activeDeck.id) return deck;

      return {
        ...deck,
        cards: [...deck.cards, { question, answer }],
      };
    });

    setDecks(updatedDecks);
    if (originalLength !== null) {
      setOriginalLength(prev => prev! + 1);
    }

    setQuestion("");
    setAnswer("");
    setIsAddingCard(false);
  };

  const nextCard = (action: "know" | "don't know") => {
    if (!activeDeck || activeDeck.cards.length === 0) return;
    if (action === "know") {
      setScore((prev) => {
        const newScore = prev + 1;
        if (originalLength !== null && newScore === originalLength) {
          setActiveDeckId(null);
          setIndex(0);
          setFlipped(false);
          setOriginalLength(null);
        }
        return newScore;
      });
    } else {
      activeDeck.cards.push(activeDeck.cards.splice(index, 1)[0]);
    }
    setFlipped(false);
    setIndex((prev) => (prev + 1) % activeDeck.cards.length);
  };

  return (
    <div id="root">
      <aside>
        {decks.map((deck) => (
          <button
            key={deck.id}
            className={activeDeckId === deck.id ? 'active' : ''}
            onClick={() => {
              setActiveDeckId(deck.id);
              setIndex(0);
              setFlipped(false);
              setScore(0);
              setOriginalLength(deck.cards.length);
            }}
          >
            {deck.title}
          </button>
        ))}
      </aside>

      <div className="app">
        <h1>Flip & Learn</h1>

        {!activeDeck ? (
          <p>Choose a deck 📚</p>
        ) : activeDeck.cards.length === 0 ? (
          <p>No cards in this deck 😢</p>
        ) : (
          <div className="card-container">
            <h2>{activeDeck.title}</h2>
            <p>{activeDeck.mainQuestion}</p>

            <div className="currentCard" onClick={() => setFlipped((prev) => !prev)}>
              <div className={`card ${flipped ? 'flipped' : ''}`}>
                <div className="front">
                  {currentCard?.question}
                </div>
                <div className="back">
                  {currentCard?.answer}
                </div>
              </div>
            </div>
            <div className="button-group">
            <button type="button" className="know" onClick={() => nextCard("know")}>Know</button>
            <p id="score">{score}/{activeDeck?.cards.length}</p>
            <button type="button" className="dontknow" onClick={() => nextCard("don't know")}>Don't know</button>
            </div>
          </div>
        )}

        <button onClick={() => setIsAddingCard(true)}>+ Add card</button>

        {isAddingCard && (
          <div className="modal">
            <div className="modalContent">
              <h3>Add card</h3>

              <input
                placeholder="Question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />

              <input
                placeholder="Answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />

              <div className="modal-buttons">
                <button onClick={addCard}>Save</button>
                <button onClick={() => setIsAddingCard(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        <button onClick={() => setIsCreatingDeck((p) => !p)}>
          Create Deck
        </button>

        {isCreatingDeck && (
          <form onSubmit={handleCreateDeck} className="createDeck">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Deck title"
            />

            <input
              value={mainQuestion}
              onChange={(e) => setMainQuestion(e.target.value)}
              placeholder="Main question (e.g. Translate words)"
            />

            <button type="submit">Create</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default App;
