import db from '../../config/database.js';
import bcrypt from 'bcrypt';
import validator from 'validator';

class UserC {
  async store(req, res) {
    try {
      const { name, email, password, role } = req.body;

      if (!name || name.length < 3 || name.length > 255) {
        return res.status(400).json({
          erro: 'Invalid name, please enter a name between 3 and 255 characters',
        });
      }

      if (!password || password.length < 6 || password.length > 50) {
        return res.status(400).json({
          erro: 'Password must contain between 6 and 50 characters',
        });
      }

      if (!email || !validator.isEmail(email)) {
        return res.status(400).json({
          erro: 'Invalid email address',
        });
      }
      const { data: UserEmail } = await db
        .from('users')
        .select('email')
        .eq('email', email)
        .maybeSingle();
      if (UserEmail) {
        if (UserEmail.email === email) {
          return res.status(400).json({
            erro: 'This email is already used by another user',
          });
        }
      }

      const allowedRoles = ['superadmin', 'admin', 'trainer'];
      const saferole = allowedRoles.includes(role) ? role : 'trainer';

      const password_hash = await bcrypt.hash(password, 8);

      const { data: newUser, error } = await db
        .from('users')
        .insert({
          name,
          email,
          password_hash,
          role: saferole,
        })
        .select('id,name,email,role')
        .single();

      if (error) {
        console.log(UserEmail.email);
        console.log(email);
        return res.status(400).json({ erro: error.message });
      }

      return res.status(201).json(newUser);
    } catch (e) {
      console.log(e);
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }

  async index(req, res) {
    try {
      const { data, error } = await db
        .from('users')
        .select('id,name,email,role,created_at,password');

      if (error) {
        return res.status(400).json({ erro: error.message });
      }

      return res.json(data);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }

  async show(req, res) {
    try {
      const { id } = req.params;

      const { data: user, error } = await db
        .from('users')
        .select('id,name,email,role,created_at')
        .eq('id', id)
        .single();

      if (error || !user) {
        return res.status(404).json({
          erro: 'User not found',
        });
      }

      return res.json(user);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }

  async update(req, res) {
    try {
      const id = req.user.id;

      if (!id) {
        return res.status(401).json({
          erro: 'Authentication required',
        });
      }

      const { name, email, password, role } = req.body;
      const updates = {};

      if (name && (name.length < 3 || name.length > 255)) {
        return res.status(400).json({
          erro: 'Invalid name',
        });
      }

      if (name) updates.name = name;

      if (email) {
        if (!validator.isEmail(email)) {
          return res.status(400).json({
            erro: 'Invalid email',
          });
        }

        const { data: userEmail } = await db
          .from('users')
          .select('id')
          .eq('email', email)
          .maybeSingle();

        if (userEmail && userEmail.id !== id) {
          return res.status(400).json({
            erro: 'This email is already used by another user',
          });
        }

        updates.email = email;
      }

      if (password) {
        if (password.length < 6 || password.length > 50) {
          return res.status(400).json({
            erro: 'Password must contain between 6 and 50 characters',
          });
        }

        updates.password_hash = await bcrypt.hash(password, 8);
      }
      const allowedRoles = ['superadmin', 'admin', 'trainer'];

      if (role) {
        if (!allowedRoles.includes(role)) {
          return res.status(400).json({
            erro: 'Invalid role',
          });
        }

        updates.role = role;
      }

      updates.updated_at = new Date().toISOString();

      const { data, error } = await db
        .from('users')
        .update(updates)
        .eq('id', id)
        .select('id,name,email,role')
        .single();

      if (error || !data) {
        return res.status(404).json({
          erro: 'User not found',
        });
      }

      return res.json(data);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }

  async delete(req, res) {
    try {
      const id = req.user.id;

      if (!id) {
        return res.status(400).json({
          erro: 'Id not provided',
        });
      }

      const { data, error } = await db
        .from('users')
        .delete()
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        return res.status(404).json({
          erro: 'User not found',
        });
      }

      return res.json(data);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }
}

export default new UserC();
