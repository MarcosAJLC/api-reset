import db from '../../config/database.js';
import validator from 'validator';
import { createClient } from '@supabase/supabase-js';

class StudentC {
  async index(req, res) {
    const created_by = req.user.id;
    const { data: student, error: errorInsercao } = await db
      .from('student')
      .eq('created_by', created_by)
      .select('');
    if (errorInsercao) {
      return res.status(400).json({ erro: errorInsercao.message });
    }
    return res.status(201).json(student);
  }

  async search(req, res) {
    const search = req.body.search?.trim();
    const id = req.user.id;

    try {
      let database = db.from('student')
        .select(`name, lastname, email, age, weight, height,status, training_center(
    name,
    email), student_workout_plan(workout_plan_name)`);

      if (!search) {
        database = database.eq('created_by', id);
      } else {
        database = database.or(
          `and(created_by.eq.${id},name.ilike.%${search}%),
         and(created_by.eq.${id},lastname.ilike.%${search}%),
         and(created_by.eq.${id},email.ilike.%${search}%)`
        );
      }

      const { data: students, error } = await database;

      if (error) {
        return res.status(400).json({ erro: error.message });
      }

      return res.status(200).json(students);
    } catch (e) {
      return res.status(500).json({ erro: 'Internal server error' });
    }
  }

  async store(req, res) {
    const created_by = req.user.id;

    const {
      name,
      lastname,
      email,
      age,
      weight,
      height,
      training_center_id,
      workout_plan,
    } = req.body;

    if (!Array.isArray(workout_plan) || workout_plan.length === 0) {
      return res.status(400).json({
        error: 'workout_plan must be a non-empty array',
      });
    }
    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        erro: 'Invalid email address',
      });
    }
    const { data: UserEmail } = await db
      .from('student')
      .select('*')
      .eq('email', email)
      .eq('created_by', created_by)
      .maybeSingle();

    if (UserEmail) {
      if (UserEmail.created_by === created_by) {
        if (UserEmail.email === email) {
          return res.status(400).json({
            erro: 'This email is already used by another user',
          });
        }
      }
    }
    const { data: Plan_W, error: Plan_error } = await db
      .from('workout_plan')
      .select('name')
      .in('name', workout_plan);

    if (Plan_error || Plan_W.length !== workout_plan.length) {
      return res.status(400).json({ error: 'One or more plans not found.' });
    }
    if (training_center_id === '') {
      return res
        .status(400)
        .json({ erro: 'A training center is required to proceed.' });
    }

    const { data: newStudent, error } = await db
      .from('student')
      .insert({
        name,
        lastname,
        email,
        age,
        weight,
        height,
        training_center_id,
        created_by,
      })
      .select('id, name, lastname')
      .single();

    if (error) {
      return res.status(400).json({ erro: error.message });
    }

    const plansToInsert = workout_plan.map((plan) => ({
      student_id: newStudent.id,
      workout_plan_name: plan,
      training_center_id,
    }));

    const { error: planError } = await db
      .from('student_workout_plan')
      .insert(plansToInsert);

    if (planError) {
      console.log(newStudent);
      return res.status(400).json({ error: planError.message });
    }

    return res.status(201).json(newStudent);
  }
  async update(req, res) {
    const { id } = req.params;
    const created_by = req.user.id;
    const {
      name,
      email,
      lastname,
      age,
      weight,
      height,
      training_center_id,
      workout_plan,
    } = req.body;
    const updates = {};

    if (name && (name.length < 3 || name.length > 255)) {
      return res.status(400).json({
        erro: 'Invalid name,please enter a name between 3 and 255 caracters',
      });
    } else if (name) {
      updates.name = name;
    }
    if (training_center_id && !Number.isInteger(training_center_id)) {
      return res.status(400).json({ error: 'Training center ID is required.' });
    }
    const { data: Center, erro: errorCenter } = await db
      .from('training_center')
      .select('name, email')
      .eq('id', training_center_id)
      .single();

    if (errorCenter || !Center) {
      console.log(training_center_id);
      return res.status(400).json({ error: 'Training center not found.' });
    }
    updates.training_center_id = training_center_id;

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({
          erro: 'Invalid email',
        });
      }

      const { data: userEmail } = await db
        .from('student')
        .select('*')
        .eq('email', email)
        .eq('created_by', created_by)
        .maybeSingle();

      if (userEmail.created_by === created_by)
        if (userEmail.id !== Number(id)) {
          if (userEmail === email) {
            console.log(userEmail.id);
            console.log(id);
            console.log(req.body);
            return res.status(400).json({
              erro: 'This email is already used by another user',
            });
          }
        }
    }

    if (lastname && (lastname.length < 3 || lastname.length > 255)) {
      return res
        .status(400)
        .json(
          'The last name provided is invalid,it must contain between 3 and 255 caracters'
        );
    } else if (lastname) {
      updates.lastname = lastname;
    }

    if (age && !Number.isInteger(age)) {
      return res.status(400).json('Age must be an integer');
    } else if (age) {
      updates.age = age;
    }

    if (weight && isNaN(weight)) {
      return res.status(400).json('Weight must be a numeric value');
    } else if (weight) {
      updates.weight = weight;
    }

    if (height && isNaN(height)) {
      return res.status(400).json('Height must be a numeric value');
    } else if (height) {
      updates.height = height;
    }

    const { data: Plan_W, error: Plan_error } = await db
      .from('workout_plan')
      .select('name')
      .in('name', workout_plan);

    if (Plan_error || Plan_W.length !== workout_plan.length) {
      return res.status(400).json({ error: 'One or more plans not found.' });
    }

    const { data: student } = await db
      .from('student')
      .select('*')
      .eq('id', Number(id))
      .single();

    updates.updated_at = new Date().toISOString();
    const { data: newStudent, error: errorInsercao } = await db
      .from('student')
      .update(updates)
      .eq('id', Number(id))
      .eq('created_by', created_by)
      .select('name, lastname, email, age, weight, height');
    if (errorInsercao) {
      return res.status(400).json({ erro: errorInsercao.message });
    }
    const { error: planDeleteError } = await db
      .from('student_workout_plan')
      .delete()
      .eq('student_id', Number(id));
    if (planDeleteError) {
      return res.status(200).json({ error: planDeleteError });
    }
    const plansToUpdate = workout_plan.map((plan) => ({
      student_id: Number(id),
      workout_plan_name: plan,
      training_center_id,
    }));
    console.log(newStudent.id);
    const { error: planError } = await db
      .from('student_workout_plan')
      .insert(plansToUpdate)
      .eq('student_id', Number(id));

    if (planError) {
      return res.status(400).json({ error: planError.message });
    }

    return res.status(200).json(newStudent);
  }
  async show(req, res) {
    try {
      const created_by = req.user.id;
      const { id } = req.params;
      if (!id) {
        return res
          .status(404)
          .json('The ID was either not provided or could not be located.');
      }

      const { data: student, error: errorInsercao } = await db
        .from('student')
        .select('*')
        .eq('created_by', created_by)
        .eq('id', Number(id))
        .single();
      if (errorInsercao) {
        return res.status(400).json({ erro: errorInsercao.message });
      }
      if (!student) {
        return res.status(404).json('Student not found');
      }
      return res.status(201).json(student);
    } catch (e) {
      return res
        .status(400)
        .json({ errors: e.errors.map((err) => err.message) });
    }
  }
  async delete(req, res) {
    try {
      const created_by = req.user.id;
      const { id } = req.params;
      if (!id) {
        return res
          .status(404)
          .json('The ID was either not provided or could not be located.');
      }

      const { data: student, error: errorInsercao } = await db
        .from('student')
        .delete()
        .select('name, lastname, email, age, weight, height')
        .eq('created_by', created_by)
        .eq('id', Number(id));
      if (errorInsercao) {
        return res.status(400).json({ erro: errorInsercao.message });
      }
      if (!student) {
        return res.status(404).json('Student not found');
      }
      return res
        .status(201)
        .json('The student was successfully removed from the system.');
    } catch (e) {
      return res
        .status(400)
        .json({ errors: e.errors.map((err) => err.message) });
    }
  }
}

export default new StudentC();
