import db from '../../config/database.js';
import validator from 'validator';

class training_center {
  async store(req, res) {
    const { name, email, phone } = req.body;
    if (name && (name.length > 255 || name.length < 3)) {
      return res.status(400).json({
        erro: 'Invalid name,please enter a name between 3 and 255 caracters',
      });
    }
    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json('The email address provided is either invalid or already in use');
    }
    if (!phone || phone.length !== 9) {
      return res.status(400).json('Please enter a valid phone number.');
    }
    const allowedRoles = ['admin', 'superadmin'];

    if (!allowedRoles.includes(req.user.role)) {
      console.log(req.user.role);
      return res
        .status(403)
        .json('Only administrators are allowed to create a training center.');
    }
    const { data: training_center, error: errorInsercao } = await db
      .from('training_center')
      .insert({
        name,
        email,
        phone: Number(phone),
        created_by_admin: req.user.id,
      })
      .select('id, name, email, phone');

    if (errorInsercao) {
      return res.status(400).json({ erro: errorInsercao.message });
    }
    return res.status(200).json({ data: training_center });
  }
  async update(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          erro: 'Authentication required. Please sign in to continue.',
        });
      }

      const { name, email, phone } = req.body;
      const updates = {};

      if (name && (name.length < 3 || name.length > 255)) {
        return res.status(400).json({
          erro: 'Invalid name,please enter a name between 3 and 255 caracters',
        });
      } else if (name) {
        updates.name = name;
      }
      if (!phone || phone.length !== 9) {
        return res.status(400).json('Please enter a valid phone number.');
      } else if (phone) {
        updates.phone = phone;
      }

      if (email) {
        if (!validator.isEmail(email)) {
          return res.status(400).json({
            erro: 'Invalid email',
          });
        }

        const { data: userEmail } = await db
          .from('training_center')
          .select('id')
          .eq('email', email)
          .maybeSingle();

        if (!userEmail && userEmail.id !== id) {
          console.log(userEmail.id, 'id:', id);
          return res.status(400).json({
            erro: 'This email is already used by another user',
          });
        }

        updates.email = email;
      }

      updates.updated_at = new Date().toISOString();
      const { data, error } = await db
        .from('training_center')
        .update(updates)
        .eq('id', Number(id))
        .select('id,name,email,phone');

      if (error || !data || data.length === 0) {
        return res.status(404).json({ erro: 'User not found by ID' });
      }
      return res.status(200).json(data[0]);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server erro' });
    }
  }
  async delete(req, res) {
    try {
      const idUser = req.user.id;
      const { id } = req.params;
      if (!id) {
        console.log(id);
        return res.status(400).json({ erro: 'Id was not provided' });
      }

      const { data, error } = await db
        .from('training_center')
        .delete()
        .eq('id', Number(id))
        .eq('created_by_admin', idUser)
        .select('*');

      if (error || !data || data.length === 0) {
        return res.status(404).json({ erro: 'User not found by ID' });
      }

      return res.status(200).json(data[0]);
    } catch (e) {
      console.log(e);
      return res.status(500).json({ erro: 'Internal server erro' });
    }
  }
}
export default new training_center();
