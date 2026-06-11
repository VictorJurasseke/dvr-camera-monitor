const net = require("net");


function dvrOnline({ ip, port, timeout = 3000 }) {



  return new Promise((resolve) => {
    const socket = new net.Socket();

    let online = false;

    socket.setTimeout(timeout);

    socket.on("connect", () => {
      online = true;
      socket.destroy();
    });

    socket.on("timeout", () => {
      socket.destroy();
    });

    socket.on("error", () => {
      socket.destroy();
    });

    socket.on("close", () => {
      resolve(online);
    });

    socket.connect(port, ip);
  });
}

module.exports = dvrOnline 