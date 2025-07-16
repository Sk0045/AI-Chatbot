import { useEffect, useRef, useState } from 'react';
import { chatBot } from '../services/googleapi';

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [recentHistory, setRecentHistory] = useState([JSON.parse(localStorage.getItem('history'))]);
  const [selectHistory, setSelectHistory] = useState('');
  const ScrollAns = useRef();
  const [loader, setloader] = useState(false);
  const [darkmode, setdarkmode] = useState('dark');

  const handleAsk = async () => {
    if (!question && !selectHistory) {
      return false;
    }
    if (question) {
      if (localStorage.getItem('history')) {
        let history = JSON.parse(localStorage.getItem('history'))
        history = [question, ...history]
        localStorage.setItem('history', JSON.stringify(history))
        setRecentHistory(history)
      }
      else {
        localStorage.setItem('history', JSON.stringify([question]))
        setRecentHistory([question])
      }
      setloader(true);
     
    }
    if (!question.trim()) return;
    const answer = await chatBot(question);

    setMessages(prev => [
      ...prev,
      { type: 'q', text: question ? question : selectHistory },
      { type: 'a', text: answer }
    ]);

     setTimeout(() => {
      console.log(ScrollAns.current.scrollTop)
        ScrollAns.current.scrollTop = ScrollAns.current.scrollHeight;
      }, 500);

    setQuestion(""); // clear input
    setloader(false);

  };
  const handledelete = () => {
    localStorage.clear();
    setRecentHistory([]);
  }
  const isEnter = (event) => {
    if (event.key == 'Enter') {
      handleAsk();
    }

  }

  const payloadData = question ? question : selectHistory
  console.log(payloadData)
  useEffect(() => {

  }, [setSelectHistory]);
  useEffect(() => {
    console.log(darkmode);

    if (darkmode == 'dark') {

      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkmode])

  return (
    <div className={darkmode == 'dark' ? 'dark:bg-black' : 'dark:bg-white'}>
      <div className='grid grid-cols-5'>
        <select onChange={(event) => setdarkmode(event.target.value)} className='fixed bg-transparent bottom-0 p-5'>
          <option className='bg-transparent' value='dark'>Dark</option>
          <option className='bg-transparent text-black' value='light'>Light</option>
        </select>
        <div ref={ScrollAns} className='col-span-1  bg-zinc-800 text-white  h-screen text-center pt-5'>
          <h1 className='text-center text-2xl p-2 flex justify-between  '><span>Recent History</span>
            <button onClick={handledelete}><img className="filter invert sepia hue-rotate-[-30deg] saturate-200" src="./delete.svg" alt="" /></button>
          </h1>
          <ul className='text-gray-300 text-left overflow-auto text-sm p-2  m-4'>
            {recentHistory && recentHistory.map((item) => (
              <li onClick={() => setSelectHistory(item)} className='p-1 pl-5 truncate dark:text-zinc-400  cursor-pointer dark:hover:bg-zinc-700 text-white dark:hover:text-zinc-200 hover:bg-red-300 rounded-2xl text-xl'>{item}</li>
            )
            )}
          </ul>
        </div>

        <div className='col-span-4 p-10 h-screen'>
          <h1 className='text-6xl pb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-pink-700 to-violet-700'>Hello, User Ask me Anything</h1>
          {
            loader ?
              <div role="status">
                <svg aria-hidden="true" class="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-purple-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                  <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                </svg>
                <span class="sr-only">Loading...</span>
              </div> : null
          }
          <div className='container h-80 text-white'>
            <div className=' rounded-xl p-5 overflow-auto h-72 space-y-3 '>

              {messages.map((msg, idx) => (
                <div key={idx} className={`${msg.type === 'q' ? 'text-right text-white-400 p-2 w-fit border-3xl rounded-tl-3xl rounded-bl-3xl rounded-br-2xl dark:bg-neutral-500 dark:text-white text-black bg-red-100  ' : 'dark:text-gray-400 text-black'}`}>
                  <strong>{msg.type === 'q' ? '' : ''}</strong> {msg.text}
                </div>
              ))}
            </div>
          </div>

          <div className='dark:bg-zinc-800 bg-red-200  w-1/2 dark:text-white text-zinc-800 m-auto rounded-3xl h-16 pr-5 border-zinc-700 border flex mt-5'>
            <input
              onKeyDown={isEnter}
              className='bg-transparent w-full h-full p-3 outline-none'
              value={question}
              type="text"
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='Ask me anything'
            />
            <button
              className='bg-blue-600 w-20 h-10 flex justify-center items-center mt-3 rounded-2xl text-xl'
              onClick={handleAsk}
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
