import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
//
import ButtonContainer from "./ButtonContainer";
import { ConnectionManagerContainer } from "./user/ConnectionManagerContainer";
import { identify } from "./httpApi";
import { getLocallyStoredToken } from "./utils";

interface Props {
  readonly isConnected: boolean;
}

export function ConnectionState({ isConnected = false }: Props) {
  return <p>{`Connected? ${isConnected}`}</p>;
}

// "undefined" means the URL will be computed from the `window.location` object
const URL = "ws://localhost:8080";

const socket = io(URL as string, { autoConnect: false });
socket.auth = {
  token: getLocallyStoredToken(),
};
socket.connect();

const App = () => {
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      // notify server via http that the client is connected
      // so it can set the state of the client to connected
      identify(getLocallyStoredToken());
    };

    const onDisconnect = () => {
      setIsConnected(false);
      // notice that we do not de-identify so that the client can re-connect
      // without having to re-identify
    };

    // listeners
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    // logging server events for debug and test
    socket.onAny((msg, ...args) => console.log(msg, ...args));

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  return (
    <div className="App">
      <h1>{"Connected Components using Websockets"}</h1>
      <i>{"Turn off AdBlockers and Cookie blockers if connection fails."}</i>
      <ConnectionManagerContainer isConnected={isConnected} socket={socket} />
      <p>
        <ButtonContainer socket={socket} />
      </p>
    </div>
  );
};

export default App;
