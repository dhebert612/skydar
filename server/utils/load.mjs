import fs from 'node:fs/promises';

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