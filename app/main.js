const net=require("net")
const server=net.createServer((connection)=>{
    //this is the format of the redis serialisation protocol
    //\r\n means carriage return + newline (standard TCP text protocol termination).
    //It tells the TCP client “this message is complete” so it can parse it.
    connection.on('data',(data)=>{
        connection.write(`+PONG\r\n`)
    })


    //Node's TCP sockets only emit certain built-in events — like 'data', 'end', 'error', 'close', 'connect'.
    connection.on('end',()=>{
        console.log("Client disconnected")
    })

    //The connection object here is a net.Socket instance, and net.Socket inherits from EventEmitter.
    //EventEmotter are those which emits events and cause further action for those who are waiting for those events to happen
})
server.listen(6379,"127.0.0.1")