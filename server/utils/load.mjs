import fs from 'node:fs/promises';

/**
 * Reads a JSON file asynchronously and returns the parsed object.
 *
 * Logs the file read attempt, catches JSON or file system errors,
 * and rethrows them so the caller can handle the failure.
 *
 * @async
 * @function read
 * @param {string} filename - Path to the JSON file to read.
 * @returns {Promise<any>} Parsed JSON content from the file.
 *
 * @throws {Error} If the file cannot be read or the JSON is invalid.
 *
 * @example
 * const data = await read('./config.json');
 * console.log(data.key);
 */
async function read(filename) {
  let data;
  console.log('reading the file');

  try {
    const contents = await fs.readFile(filename);
    data = JSON.parse(contents);
  } catch (err) {
    console.error(err.message);
    throw err;
  }
  return data;
}

export default read;