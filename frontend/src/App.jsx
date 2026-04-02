
import ChatBox from './ChatBox'
import { useState } from "react";
import ThreeScene from './ThreeScene'

function App() {

  const [actionQueue, setActionQueue] = useState([]);

  function enqueueActions(actions) {
    setActionQueue(prev => [...prev, ...actions]);
  }

  function popAction() {
    setActionQueue(prev => prev.slice(1));
  }

  return (
    <div>
      <ThreeScene actionQueue={actionQueue} popAction={popAction} />
      <ChatBox enqueueActions={enqueueActions} />
    </div>
  )
}

export default App
