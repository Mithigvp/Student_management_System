// Creates an Error that carries an HTTP status code: throw httpError(404, "Not found")
module.exports = (status, message) => {
  const err = new Error(message);
  err.statusCode = status;
  return err;
};
