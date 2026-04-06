const os = require("os");

function getSystemMetrics() {

 
  return { 
    cpuLoad: os.loadavg(),
    totalMemory: os.totalmem(),
    freeMemory: os.freemem(),
    uptime: os.uptime() 
  }; 
}

module.exports =  getSystemMetrics ;