import { loginUser } from '../services/authService.js';

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    const result = await loginUser(username, password);
    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
}
