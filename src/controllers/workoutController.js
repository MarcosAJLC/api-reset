import db from '../../config/database.js';

class WorkoutC {
  async store(req, res) {
    const created_by = req.user.id;
    const { name, description, training_center_id } = req.body;
    if (name && (name.length < 3 || name.length > 255)) {
      return res.status(400).json({
        erro: 'Invalid name,please enter a name between 3 and 255 caracters',
      });
    }
    if (training_center_id === '') {
      return res
        .status(400)
        .json({ erro: 'A training center is required to proceed.' });
    }

    const { data: newWorkout, error: errorInsercao } = await db
      .from('workout_plan')
      .insert({
        name,
        description,
        training_center_id: training_center_id || null,
        created_by,
      })
      .select('name,description, training_center_id(name, email)');

    if (errorInsercao) {
      console.log(created_by);
      return res.status(400).json({ erro: errorInsercao.message });
    }
    console.log(created_by);
    return res.status(201).json(newWorkout);
  }
  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description, training_center_id } = req.body;
      const updates = {};

      if (name && (name.length < 3 || name.length > 255)) {
        return res.status(400).json({
          erro: 'Invalid name,please enter a name between 3 and 255 caracters',
        });
      } else if (name) {
        updates.name = name;
      }

      if (description) {
        updates.description = description;
      }
      if (training_center_id === '') {
        return res
          .status(400)
          .json({ erro: 'A training center is required to proceed.' });
      }
      if (training_center_id) {
        updates.training_center_id = training_center_id;
      }

      const { data: newWorkout, error: errorInsercao } = await db
        .from('workout_plan')
        .update(updates)
        .eq('id', id)
        .select('id,name,description')
        .single();
      if (errorInsercao || !newWorkout) {
        return res.status(404).json({
          erro: 'plan not found',
        });
      }
      return res.status(200).json(newWorkout);
    } catch (e) {
      return res.status(400).json({ erro: errorInsercao.message });
    }
  }

  async delete(req, res) {
    const { id } = req.params;

    const { data, error } = await db
      .from('workout_plan')
      .delete()
      .select('*')
      .eq('id', id);

    if (error) {
      return res.status(400).json({ erro: error.message });
    }
    return res.status(200).json(data);
  }
  async integracao(req, res) {
    const { training_center_id, workout_plan } = req.body;
    const { id } = req.params;
    const plansToInsert = workout_plan.map((plan) => ({
      student_id: id,
      workout_plan_name: plan,
      training_center_id,
    }));

    const { error: planError } = await db
      .from('student_workout_plan')
      .insert(plansToInsert);

    if (planError) {
      console.log(plansToInsert);
      return res.status(400).json({ error: planError.message });
    }
    return res.status(200).json('Plan assigned to the student.');
  }
}
export default new WorkoutC();
