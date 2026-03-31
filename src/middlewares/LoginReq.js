// import jwt from 'jsonwebtoken';

// export default (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader) {
//     return res.status(401).json({ erro: 'Login required' });
//   }

//   const [, token] = authHeader.split(' ');
//   try {
//     const dados = jwt.verify(token, process.env.Token);
//     const { id, email, role } = dados;
//     req.userId = id;
//     req.userEmail = email;
//     req.userRole = role;
//     return next();
//   } catch (e) {
//     return res.status(401).json({ erro: 'Token Expirado ou Inválido' });
//   }
// };

import jwt from 'jsonwebtoken';

export default (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Login required' });
  }

  const [, token] = authHeader.split(' ');

  try {
    const decoded = jwt.verify(token, process.env.Token);

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    return next();
  } catch (e) {
    console.log(e.msg);
    console.log(token);
    return res.status(401).json({ error: 'Token expired or invalid' });
  }
};
