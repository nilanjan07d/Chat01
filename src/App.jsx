import React, { useEffect, useState, useRef } from 'react';
import { ZIM } from 'zego-zim-web';
import bg from "./assets/bg235.avif";

function App() {
  const [userInfo, setUserInfo] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState("User1");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const appID = 38789546;
  const tokenA = "04AAAAAGisnX8ADGaJUEKuswIVZ7NVhQCtSxrgJ9DKx7M69zQd7hA2zl21RBMOtdQ3qEcUaYWBaZaAUrXqH4lGtdWTyspVwbM+YqeAsYK8HuQJf0Swlrmw+GacpaTaX6K1nJztdXzfHiJ+ErhLPx/JittZ8fi7UjsjthWW9kAi/zqPX7XfR1X/xzSG07cETXDeW+pZgvWOAD/HhYt/RU1d7gO0Wv2H0ieO3aQY555wIVzh6cUD894JsI27wq35Y5OrorwLjYsB";
  const tokenB = "04AAAAAGisnbYADIC+GduJ79c5haih1QCuIy1oWW+XfLIFfPCocGmw4ZQlCUC8Vq5Oy3XIR1xieZXKqMDN9NmAf57GYNvsgbioSKj6tVRLc/49B29CJ+fEKmVnkAzPDZTuZQUl0mT4Iw2DBLV3cgZNHvaOjVHCIe5fVxeEVhTiow8dvT77D50CtzPOIt0LKCClhdeA6VokbIEFo3w5ArQu+Jm5bxoIXgCjxvtbezNxOsnP/aauP1Ix3aAqUgHsunagJErPwWtkAQ==";

  const messageEndRef = useRef(null);
  const zimRef = useRef(null);

  // Init ZIM instance
  useEffect(() => {
    if (!zimRef.current) {
      const instance = ZIM.create(appID);
      zimRef.current = instance;

      instance.on("error", (zim, errorInfo) => {
        console.log("error", errorInfo.code, errorInfo.message);
      });

      instance.on("connectionStateChanged", (zim, { state, event }) => {
        console.log("connectionStateChanged", state, event);
      });

      instance.on("peerMessageReceived", (zim, { messageList }) => {
        setMessages((prev) => [...prev, ...messageList]);
      });

      instance.on("tokenWillExpire", (zim, { second }) => {
        console.log("tokenWillExpire", second);
        instance
          .renewToken(selectedUser === "User1" ? tokenA : tokenB)
          .then(() => {
            setIsLoggedIn(true);
            console.log("Token renewed");
          })
          .catch((err) => {
            console.log("Token renewal failed:", err);
          });
      });
    }

    return () => {
      if (zimRef.current) {
        zimRef.current.destroy();
        zimRef.current = null;
      }
    };
  }, [appID, selectedUser, tokenA, tokenB]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Login
  const handleLogin = () => {
    const info = { userID: selectedUser, userName: selectedUser };
    setUserInfo(info);

    const loginToken = selectedUser === "User1" ? tokenA : tokenB;
    if (zimRef.current) {
      zimRef.current.login(info, loginToken)
        .then(() => {
          console.log("Login success");
          setIsLoggedIn(true);
        })
        .catch((err) => {
          console.log("Login failed", err);
        });
    } else {
      console.log("Instance error");
    }
  };

  // Send message
  const handleSendMessage = () => {
    if (!isLoggedIn || !messageText.trim()) return;

    const toConversationID = selectedUser === "User1" ? "User2" : "User1";
    const conversationType = 0;
    const config = { priority: 1 };

    const messageTextObj = {
      type: 1,
      message: messageText,
      extendedData: "",
    };

    zimRef.current.sendMessage(
      messageTextObj,
      toConversationID,
      conversationType,
      config
    )
      .then(({ message }) => {
        setMessages((prev) => [...prev, message]);
      })
      .catch((err) => {
        console.log("sendMessage failed", err);
      });

    setMessageText("");
  };

  // Format time
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="p-[20px] w-full h-[100vh] flex items-center flex-col"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <h1 className="text-white font-bold text-[30px] mb-5">
        Real Time Chat App
      </h1>

      {!isLoggedIn ? (
        // -------------------- LOGIN UI --------------------
        <div className="w-[90%] max-w-[600px] h-[400px] overflow-auto p-[20px] backdrop-blur shadow-2xl bg-[#00000040] rounded-xl flex flex-col items-center justify-center gap-[30px] border-2 border-gray-700">
          <h1 className="text-[24px] font-semibold text-white">Select User</h1>
          <select
            className="px-[50px] rounded-xl py-[5px] bg-[#1f2525] text-white"
            onChange={(e) => setSelectedUser(e.target.value)}
            value={selectedUser}
          >
            <option value="User1">User1</option>
            <option value="User2">User2</option>
          </select>
          <button
            className="p-[10px] bg-white font-semibold cursor-pointer text-black rounded-lg w-[100px]"
            onClick={handleLogin}
          >
            Login
          </button>
        </div>
      ) : (
        // -------------------- CHAT UI --------------------
        <div className="w-[90%] max-w-[800px] h-[600px] p-[20px] backdrop-blur shadow-2xl bg-[#00000040] rounded-xl flex flex-col border-2 border-gray-700 relative">
          <h2 className="text-white text-[20px] mb-2">
            {userInfo.userName}{" "}
            <span className="text-gray-400">chatting with</span>{" "}
            {selectedUser === "User1" ? "User2" : "User1"}
          </h2>
          <div className="w-full h-[1px] bg-gray-800 mb-3"></div>

          {/* Chat messages */}
          <div className="flex-1 rounded-2xl w-full p-[10px] flex flex-col gap-[10px] h-[400px] overflow-auto">
            {messages.map((msg, index) => {
              const isOwnMessage = msg.senderUserID === userInfo.userID;
              return (
                <div
                  key={index}
                  className={`flex ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  } w-full`}
                >
                  <div
                    className={`px-[15px] py-[8px] shadow-lg text-white max-w-[70%] break-words 
                    ${
                      isOwnMessage
                        ? "bg-[#1c2124] rounded-bl-0 rounded-t-2xl rounded-br-2xl"
                        : "bg-[#2e3538] rounded-br-0 rounded-t-2xl rounded-bl-2xl"
                    }`}
                  >
                    <div>{msg.message}</div>
                    <div className="text-[12px] text-gray-400 mt-1 text-right">
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messageEndRef}></div>
          </div>

          {/* Input box */}
          <div className='flex items-center justify-center gap-[20px] w-full h-[100px] absolute bottom-0 left-0 px-[20px]'>
            <input type="text" placeholder='message' className='rounded-2xl bg-gray-700 outline-none 
            text-white px-[20px] py-[10px] placeholder-white w-full' onChange={(e)=>setMessageText(e.target.value)} value={messageText}/>
            <button className='p-[10px] bg-white text-black rounded-2xl w-[100px] font-semibold'
            onClick={handleSendMessage}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;