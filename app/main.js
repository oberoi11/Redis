const net=require("net")
const server=net.createServer((connection)=>{
    //this is the format of the redis serialisation protocol
    //\r\n means carriage return + newline (standard TCP text protocol termination).
    //It tells the TCP client “this message is complete” so it can parse it.
    connection.write(`+PONG\r\n`)
    
})
server.listen(6379,"127.0.0.1")