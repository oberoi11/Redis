// const net=require("net")
// const server=net.createServer((connection)=>{
//     //this is the format of the redis serialisation protocol
//     //\r\n means carriage return + newline (standard TCP text protocol termination).
//     //It tells the TCP client “this message is complete” so it can parse it.
//     connection.on('data',(data)=>{
//         connection.write(`+PONG\r\n`)
//     })


//     //Node's TCP sockets only emit certain built-in events — like 'data', 'end', 'error', 'close', 'connect'.
//     connection.on('end',()=>{
//         console.log("Client disconnected")
//     })

//     //The connection object here is a net.Socket instance, and net.Socket inherits from EventEmitter.
//     //EventEmotter are those which emits events and cause further action for those who are waiting for those events to happen
// })
// server.listen(6379,"127.0.0.1")












const net = require('net');

// In-memory key-value store
const store = {};
const expiry={};

// Very basic RESP parser: turns "*3\r\n$3\r\nSET\r\n$3\r\nfoo\r\n$3\r\nbar\r\n" into ["SET", "foo", "bar"]
function parseRESP(buffer) {
  const str = buffer.toString();
  const lines = str.split('\r\n');

  const arr = [];
  let i = 0;

  if (lines[i].startsWith('*')) {
    i++; // skip the array length line
    while (i < lines.length) {
      if (lines[i].startsWith('$')) {
        const len = parseInt(lines[i].slice(1), 10);
        const value = lines[i + 1]; // actual string
        arr.push(value);
        i += 2; // skip length + value
      } else {
        i++;
      }
    }
  }

  return arr;
}

// Create TCP server
const server = net.createServer((connection) => {
  console.log('Client connected');

  connection.on('data', (data) => {
    const parts = parseRESP(data);

    if (parts.length > 0) {
      const command = parts[0].toUpperCase();

      if (command === 'PING') {
        connection.write('+PONG\r\n');
      } else if (command === 'ECHO' && parts.length > 1) {
        const msg = parts[1];
        connection.write(`$${msg.length}\r\n${msg}\r\n`);
      } else if (command === 'SET' && parts.length >= 3) {
  const key = parts[1];
  const value = parts[2];
  
  // Store the value
  store[key] = value;

  // Check if PX argument exists
  const pxIndex = parts.findIndex(
    (part, idx) => idx > 2 && part.toUpperCase() === 'PX'
  );
  
  if (pxIndex !== -1 && parts.length > pxIndex + 1) {
    const expireMs = parseInt(parts[pxIndex + 1], 10);

    // Clear previous expiry timer if exists
    if (expiry[key]) {
      clearTimeout(expiry[key]);
    }

    // Set a new timer to delete the key after expiry
    expiry[key] = setTimeout(() => {
      delete store[key];
      delete expiry[key];
    }, expireMs);
  } else {
    // No expiry - clear any previous timer
    if (expiry[key]) {
      clearTimeout(expiry[key]);
      delete expiry[key];
    }
  }

  connection.write('+OK\r\n');
}
 else if (command === 'GET' && parts.length > 1) {
        const key = parts[1];
        if (key in store) {
          const value = store[key];
          connection.write(`$${value.length}\r\n${value}\r\n`);
        } else {
          connection.write('$-1\r\n');
        }
      } else {
        connection.write('-ERR unknown command\r\n');
      }
    }
  });

  connection.on('end', () => {
    console.log('Client disconnected');
  });
});

server.listen(6379, '127.0.0.1', () => {
  console.log('Server listening on port 6379');
});
