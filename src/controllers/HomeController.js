class HomeController {
  index(req, res) {
    res.json({ message: 'API Reset', tudoCerto: 'success' });
  }
}

export default new HomeController();
