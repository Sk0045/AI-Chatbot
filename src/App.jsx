import { useEffect, useRef, useState } from 'react';
import { chatBot } from '../services/googleapi';

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [recentHistory, setRecentHistory] = useState(() => {
    const history = JSON.parse(localStorage.getItem('history'));
    return Array.isArray(history) ? history : [];
  });
  const [darkmode, setDarkmode] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });
  const ScrollAns = useRef();
  const [loader, setLoader] = useState(false);

  // Handle theme mode toggle
  useEffect(() => {
    localStorage.setItem('theme', darkmode);
    if (darkmode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkmode]);

  // Main Ask function (used by both manual input and history click)
  const handleAsk = async (input) => {
    const query = input || question;
    if (!query.trim()) return;

    const existing = JSON.parse(localStorage.getItem('history')) || [];
    const updatedHistory = [query, ...existing.filter((q) => q !== query)];
    localStorage.setItem('history', JSON.stringify(updatedHistory));
    setRecentHistory(updatedHistory);

    setLoader(true);
    const answer = await chatBot(query);
    setLoader(false);

    setMessages((prev) => [
      ...prev,
      { type: 'q', text: query },
      { type: 'a', text: answer },
    ]);

    setQuestion("");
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

  const handleEnter = (event) => {
    if (event.key === 'Enter') {
      handleAsk();
    }
  };

  return (
    <div className={darkmode === 'dark' ? 'dark' : ''}>
      <div className='grid grid-cols-5 min-h-screen'>

        {/* Theme Toggle */}
        <select
          value={darkmode}
          onChange={(e) => setDarkmode(e.target.value)}
          className='fixed z-50 bottom-4 left-4 bg-zinc-800 text-white dark:bg-white dark:text-black p-2 rounded shadow-lg'
        >
          <option value='dark'>Dark Mode</option>
          <option value='light'>Light Mode</option>
        </select>

        {/* Sidebar with History */}
        <div ref={ScrollAns} className='col-span-1 bg-zinc-800 text-white h-screen pt-5'>
          <div className='text-2xl p-2 flex justify-between items-center px-4'>
            <span>Recent History</span>
            <button onClick={handleDelete}>
              <img
                className="filter invert hue-rotate-[-30deg] saturate-200 w-6 h-6"
                src="./delete.svg"
                alt="delete"
              />
            </button>
          </div>
          <ul className='text-left overflow-auto text-sm p-2 m-4 space-y-2 max-h-[80vh]'>
            {recentHistory.map((item, index) => (
              <li
                key={index}
                onClick={() => handleAsk(item)} // Send history question to chatbot
                className='p-2 truncate cursor-pointer rounded-xl dark:text-zinc-400 dark:hover:bg-zinc-700 hover:bg-red-300 text-xl'
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Chat UI */}
        <div className='col-span-4 p-10 h-screen overflow-y-auto bg-white dark:bg-zinc-900 dark:text-white'>
          <h1 className='text-6xl pb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-pink-700 to-violet-700'>
            Hello, User. Ask me anything!
          </h1>

          {/* Loader Spinner */}
          {loader && (
            <div role="status" className='flex justify-center mb-4'>
              <svg
                aria-hidden="true"
                className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-purple-600"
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
              <span className="sr-only">Loading...</span>
            </div>
          )}

          {/* Messages */}
          <div className='container h-80'>
            <div className='rounded-xl p-5 overflow-auto h-72 space-y-3'>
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

          {/* Input */}
          <div className='dark:bg-zinc-800 bg-red-200 w-1/2 m-auto rounded-3xl h-16 pr-5 border-zinc-700 border flex mt-5'>
            <input
              onKeyDown={handleEnter}
              className='bg-transparent w-full h-full p-3 outline-none dark:text-white text-black'
              value={question}
              type="text"
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='Ask me anything'
            />
            <button
              className='bg-blue-600 w-20 h-10 flex justify-center items-center mt-3 rounded-2xl text-xl text-white'
              onClick={() => handleAsk()}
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
