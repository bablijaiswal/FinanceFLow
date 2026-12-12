exports.notFound = (req, res) => res.status(404).json({ message: 'Route not found.' });

exports.errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const msg = field === 'email' ? 'That email is already registered.' : 'That entry already exists.';
    return res.status(409).json({ message: msg });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
};
