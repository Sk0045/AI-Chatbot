import { useEffect, useRef, useState } from 'react';
import { chatBot } from '../services/googleapi';

function App() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [recentHistory, setRecentHistory] = useState(() => {
    const history = JSON.parse(localStorage.getItem('history'));
    return Array.isArray(history) ? history : [];
  });
  const [selectHistory, setSelectHistory] = useState('');
  const [loader, setLoader] = useState(false);
  const [darkmode, setDarkmode] = useState(() => localStorage.getItem('theme') || 'dark');
  const ScrollAns = useRef();

  // Handle dark mode
  useEffect(() => {
    localStorage.setItem('theme', darkmode);
    if (darkmode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkmode]);

  // Send message to chatBot
  const handleAsk = async () => {
    const input = question || selectHistory;
    if (!input.trim()) return;

    // Update localStorage history
    const existing = JSON.parse(localStorage.getItem('history')) || [];
    const updatedHistory = [input, ...existing.filter((q) => q !== input)];
    localStorage.setItem('history', JSON.stringify(updatedHistory));
    setRecentHistory(updatedHistory);

    // Show loader
    setLoader(true);

    try {
      const answer = await chatBot(input);
      setMessages((prev) => [
        ...prev,
        { type: 'q', text: input },
        { type: 'a', text: answer },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { type: 'q', text: input },
        { type: 'a', text: 'Error: Failed to get response.' },
      ]);
    } finally {
      setLoader(false);
    }

    setQuestion('');
    setTimeout(() => {
      if (ScrollAns.current) {
        ScrollAns.current.scrollTop = ScrollAns.current.scrollHeight;
      }
    }, 500);
  };

  const handleDelete = () => {
    localStorage.clear();
    setRecentHistory([]);
    setMessages([]);
  };

  const handleEnter = (e) => {
    if (e.key === 'Enter') handleAsk();
  };

  return (
    <div className={darkmode === 'dark' ? 'dark' : ''}>
      <div className="grid grid-cols-5 min-h-screen dark:bg-zinc-900 bg-white text-black dark:text-white">

        {/* Theme Toggle */}
        <select
          value={darkmode}
          onChange={(e) => setDarkmode(e.target.value)}
          className="fixed z-50 bottom-4 left-4 bg-zinc-800 text-white dark:bg-white dark:text-black p-2 rounded shadow-lg"
        >
          <option value="dark">Dark Mode</option>
          <option value="light">Light Mode</option>
        </select>

        {/* Sidebar - History */}
        <div ref={ScrollAns} className="col-span-1 bg-zinc-800 text-white h-screen pt-5">
          <div className="text-2xl p-2 flex justify-between items-center px-4">
            <span>Recent History</span>
            <button onClick={handleDelete}>
              <img
                className="w-6 h-6 filter invert"
                src="./delete.svg"
                alt="delete"
              />
            </button>
          </div>
          <ul className="text-left overflow-auto text-sm p-2 m-4 space-y-2 max-h-[80vh]">
            {recentHistory.map((item, index) => (
              <li
                key={index}
                onClick={() => setSelectHistory(item)}
                className="p-2 truncate cursor-pointer rounded-xl dark:text-zinc-400 dark:hover:bg-zinc-700 hover:bg-red-300 text-xl"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Main Chat Area */}
        <div className="col-span-4 p-10 h-screen overflow-y-auto">

          {/* Header */}
          <h1 className="text-6xl pb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-pink-700 to-violet-700">
            Hello, User. Ask me anything!
          </h1>

          {/* Loader */}
          {loader && (
            <div className="flex justify-center items-center h-24">
              <svg
                aria-hidden="true"
                className="w-10 h-10 text-gray-200 animate-spin dark:text-gray-600 fill-purple-600"
                viewBox="0 0 100 101"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M100 50.5908C100 78.2051 77.6142 100.591 ..."
                  fill="currentColor"
                />
                <path
                  d="M93.9676 39.0409C96.393 ..."
                  fill="currentFill"
                />
              </svg>
            </div>
          )}

          {/* Chat messages */}
          <div className="container h-80">
            <div className="rounded-xl p-5 overflow-auto h-72 space-y-3">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 w-fit max-w-[80%] break-words ${
                    msg.type === 'q'
                      ? 'ml-auto bg-red-100 text-black dark:bg-neutral-500 dark:text-white rounded-tl-3xl rounded-bl-3xl rounded-br-2xl'
                      : 'mr-auto bg-gray-100 text-black dark:bg-gray-700 dark:text-gray-300 rounded-tr-3xl rounded-bl-3xl rounded-br-2xl'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
          </div>

          {/* Input Field */}
          <div className="dark:bg-zinc-800 bg-red-200 w-1/2 m-auto rounded-3xl h-16 pr-5 border-zinc-700 border flex mt-5">
            <input
              onKeyDown={handleEnter}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              type="text"
              className="bg-transparent w-full h-full p-3 outline-none dark:text-white text-black"
              placeholder="Ask me anything"
            />
            <button
              onClick={handleAsk}
              className="bg-blue-600 w-20 h-10 flex justify-center items-center mt-3 rounded-2xl text-xl text-white"
            >
              Ask
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
