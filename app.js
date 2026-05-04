const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// Custom middleware for logging
app.use((req, res, next) => {
  const currentTime = new Date().toISOString();
  console.log(`Request received at: ${currentTime} - ${req.method} ${req.url}`);
  next();
});

let users = [];

const jsonResponse = (message, additional = {}) => ({
  message,
  time: new Date().toISOString(),
  ...additional,
});

app.get('/', (req, res) => {
  res.json(jsonResponse('Server Running'));
});

app.get('/users', (req, res) => {
  res.json(jsonResponse('Users retrieved', { users }));
});

app.post('/users', (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json(jsonResponse('Name and email are required'));
  }

  const emailExists = users.some(user => user.email === email);
  if (emailExists) {
    return res.status(409).json(jsonResponse('Duplicate email not allowed'));
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
  };
  users.push(newUser);

  res.status(201).json(jsonResponse('User added', { user: newUser }));
});

app.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = users.findIndex(user => user.id === id);

  if (index === -1) {
    return res.status(404).json(jsonResponse('User not found'));
  }

  const deletedUser = users.splice(index, 1)[0];
  res.json(jsonResponse('User deleted', { user: deletedUser }));
});

app.get('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find(userItem => userItem.id === id);

  if (!user) {
    return res.status(404).json(jsonResponse('User not found'));
  }

  res.json(jsonResponse('User retrieved', { user }));
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json(jsonResponse('All fields required'));
  }

  if (email === 'admin@gmail.com' && password === '1234') {
    return res.json(jsonResponse('Login Success'));
  }

  res.status(401).json(jsonResponse('Invalid Credentials'));
});

app.use((req, res) => {
  res.status(404).json(jsonResponse('Route not found'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
