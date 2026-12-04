import db from '../../config/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

class TokenC {
  async store(req, res) {
    const { email = '', password = '', RolePermission } = req.body;
    if (!email || !password) {
      return res.status(401).json({ erro: 'Email ou Senha não enviados' });
    }
    try {
      const { data: user, error } = await db
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      if (error || !user) {
        return res.status(401).json({ erro: 'Usuário não existe' });
      }
      const passwordValid = await bcrypt.compare(password, user.password_hash);
      if (!passwordValid) {
        return res.status(401).json({ erro: 'Senha inválida' });
      }
      const { id, role } = user;
      if (role === 0) {
        return res.status(403).json({ erro: 'role está vazio' });
      }
      // const { data: UserRole, error: errorRole } = await db
      //   .from('users')
      //   .select('*')
      //   .eq('role', role);
      if (RolePermission !== role) {
        console.log('role: ' + role);
        console.log(user);
        console.log(RolePermission);
        return res.status(403).json({ erro: 'User role not allowed' });
      }
      const token = jwt.sign({ id, email, role }, process.env.Token, {
        expiresIn: process.env.Token_Expiration,
      });
    } catch (err) {
      console.log(err);
    }
    return res.status(201).json({ tokenC });
  }
}

export default new TokenC();
