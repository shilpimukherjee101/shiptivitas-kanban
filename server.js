import express from 'express';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  return res.status(200).send({
    message: 'SHIPTIVITY API. Running in memory mode'
  });
});

/* -----------------------------
   IN-MEMORY DATABASE
------------------------------ */

let clients = [
  { id: 1, name: 'Stark, White and Abbott', description: 'Cloned Optimal Architecture', status: 'in-progress', priority: 1 },
  { id: 2, name: 'Wiza LLC', description: 'Exclusive Bandwidth-Monitored Implementation', status: 'complete', priority: 1 },
  { id: 3, name: 'Nolan LLC', description: 'Graphical Interface', status: 'backlog', priority: 1 },
  { id: 4, name: 'Thompson PLC', description: 'Regional Knowledgeuser', status: 'in-progress', priority: 2 },
];

/* -----------------------------
   HELPERS
------------------------------ */

const validateId = (id) => {
  const client = clients.find(c => c.id === id);
  if (!client) {
    return {
      valid: false,
      messageObj: {
        message: 'Invalid id provided.',
        long_message: 'Cannot find client with that id.',
      },
    };
  }
  return { valid: true };
};

/* -----------------------------
   ROUTES
------------------------------ */

// GET all clients (or filter by status)
app.get('/api/v1/clients', (req, res) => {
  const status = req.query.status;

  if (status) {
    const filtered = clients
      .filter(c => c.status === status)
      .sort((a, b) => a.priority - b.priority);

    return res.status(200).send(filtered);
  }

  return res.status(200).send(
    clients.sort((a, b) => a.priority - b.priority)
  );
});

// GET single client
app.get('/api/v1/clients/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  const { valid, messageObj } = validateId(id);
  if (!valid) {
    return res.status(400).send(messageObj);
  }

  const client = clients.find(c => c.id === id);
  return res.status(200).send(client);
});

/* -----------------------------
   UPDATE CLIENT (FIXED LOGIC)
------------------------------ */

app.put('/api/v1/clients/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  const { valid, messageObj } = validateId(id);
  if (!valid) {
    return res.status(400).send(messageObj);
  }

  const { status, priority } = req.body;

  const client = clients.find(c => c.id === id);

  const oldStatus = client.status;

  // update fields
  if (status) client.status = status;

  // remove from current list first
  clients = clients.filter(c => c.id !== id);

  // target status list
  const targetStatus = client.status;

  let sameStatusClients = clients.filter(c => c.status === targetStatus);

  // insert at correct position
  let newPriority = priority ?? sameStatusClients.length + 1;

  if (newPriority < 1) newPriority = 1;
  if (newPriority > sameStatusClients.length + 1) {
    newPriority = sameStatusClients.length + 1;
  }

  sameStatusClients.splice(newPriority - 1, 0, client);

  // reassign priority properly
  sameStatusClients = sameStatusClients.map((c, index) => ({
    ...c,
    priority: index + 1,
  }));

  // rebuild full list
  const otherClients = clients.filter(c => c.status !== targetStatus);

  clients = [...otherClients, ...sameStatusClients];

  return res.status(200).send(
    clients.sort((a, b) => a.priority - b.priority)
  );
});

/* -----------------------------
   START SERVER
------------------------------ */

app.listen(3001, () => {
  console.log('app running on port 3001');
});