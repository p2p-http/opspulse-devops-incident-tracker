const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/incidentController');

router.use(auth);
router.get('/stats/dashboard', c.stats);
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.getOne).put(c.update).delete(c.remove);
router.post('/:id/comments', c.addComment);

module.exports = router;
