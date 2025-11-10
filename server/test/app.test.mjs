/* eslint-disable no-undef */
import { expect } from 'chai';
import request from 'supertest';
import { createApp } from '../app.mjs';

const fakeDb = {
  connect: async () => {},
  close: async () => {},
  setCollection: async () => {},
  collection: {

  },
};

const app = createApp(fakeDb);
const BASE_LIGHT = '/api/v1/lightpollution';

describe('App middleware + basic wiring', () => {
  
  it('404 middleware: unknown route returns JSON 404 with method+url', async () => {
    const path = '/__nope__';
    const res = await request(app).get(path).expect(404);
    expect(res.headers['content-type'] || '').to.match(/application\/json/i);
    const msg = String(res.body.error || '');
    expect(msg).to.match(/Not Found:/);
    expect(msg).to.include('GET');
    expect(msg).to.include(path);
  });

  it('error handler: thrown error returns JSON 500 with message', async () => {
    const res = await request(app).get('/__throw__').expect(500);
    expect(res.headers['content-type'] || '').to.match(/application\/json/i);
    expect(String(res.body.error || '')).to.match(/Thrown error|Internal Server Error/i);
  });

  it(`light pollution router is mounted (400 on missing params)`, async () => {
    const res = await request(app).get(BASE_LIGHT).expect(400);
    expect(res.headers['content-type'] || '').to.match(/application\/json/i);
    expect(String(res.body.error || '')).to.match(/lat|lon|missing/i);
  });
});
