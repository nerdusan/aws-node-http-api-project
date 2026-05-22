const mysql = require('mysql2/promise');

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
};

// Helper function for API responses
const sendResponse = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

module.exports.createTodo = async (event) => {
  const { title } = JSON.parse(event.body);
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [result] = await connection.execute(
      'INSERT INTO todos (title) VALUES (?)',
      [title]
    );
    return sendResponse(201, { id: result.insertId, title, done: false });
  } catch (error) {
    return sendResponse(500, { error: error.message });
  } finally {
    await connection.end();
  }
};

module.exports.getTodos = async () => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [rows] = await connection.execute('SELECT * FROM todos');
    return sendResponse(200, rows);
  } catch (error) {
    return sendResponse(500, { error: error.message });
  } finally {
    await connection.end();
  }
};

module.exports.getTodo = async (event) => {
  const id = event.pathParameters.id;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [rows] = await connection.execute('SELECT * FROM todos WHERE id = ?', [id]);
    if (rows.length === 0) return sendResponse(404, { error: "Todo not found" });
    return sendResponse(200, rows[0]);
  } catch (error) {
    return sendResponse(500, { error: error.message });
  } finally {
    await connection.end();
  }
};

module.exports.updateTodo = async (event) => {
  const id = event.pathParameters.id;
  const { title, done } = JSON.parse(event.body);
  const connection = await mysql.createConnection(dbConfig);
  try {
    await connection.execute(
      'UPDATE todos SET title = ?, done = ? WHERE id = ?',
      [title, done, id]
    );
    return sendResponse(200, { message: "Updated successfully" });
  } catch (error) {
    return sendResponse(500, { error: error.message });
  } finally {
    await connection.end();
  }
};

module.exports.deleteTodo = async (event) => {
  const id = event.pathParameters.id;
  const connection = await mysql.createConnection(dbConfig);
  try {
    await connection.execute('DELETE FROM todos WHERE id = ?', [id]);
    return sendResponse(200, { message: "Deleted successfully" });
  } catch (error) {
    return sendResponse(500, { error: error.message });
  } finally {
    await connection.end();
  }
};