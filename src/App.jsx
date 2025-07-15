import { useState } from 'react'
function App() {
  const [question, setQuestion] = useState();
  const handleAsk=()=> {
   className='col-span-1'
  }
  return (
    <div className='grid gird-cols-5'>
      <div className='col-span-1 bg-zinc-800 h-screen text-center'>
      </div>
      <div className='col-span-4 p-10 '>
        <div className='container h-110 text-white'>
        </div>
        <div className='bg-zinc-800 w-1/2 text-white m-auto rounded-3xl h-16 pr-5  border-zinc-700 border flex'>
          <input className='bg-transparent w-full h-full p-3 outline-none' value={question} type="text" onChange={(e) => setQuestion(e.target.value)} placeholder='Ask me Anything' />
          <button onClick={handleAsk}>Ask</button>
        </div>

      </div>
    </div>
  )



}

export default App
