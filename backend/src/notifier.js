/**
 * In-memory broadcaster for Server-Sent Events.
 * Used to push "refresh" to clients when sales or inventory change.
 */
const clients = new Set();

function add(res) {
  clients.add(res);
  res.on('close', () => {
    clients.delete(res);
  });
}

function remove(res) {
  clients.delete(res);
}

function broadcast(event, data = {}) {
  const payload = typeof data === 'string' ? data : JSON.stringify(data);
  const message = `event: ${event}\ndata: ${payload}\n\n`;
  clients.forEach((res) => {
    if (!res.writableEnded) {
      try {
        res.write(message);
      } catch (err) {
        clients.delete(res);
      }
    }
  });
}

module.exports = { add, remove, broadcast };
