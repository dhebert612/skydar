/* eslint-disable no-undef */
import { seed } from '../utils/seed.mjs';
import sinon from 'sinon';
import { expect } from 'chai';

describe('Database Seeding', function () {
  let fakeDB;
  let mockFs;

  beforeEach(async function () {
    mockFs = {
      readFile: sinon.stub()
    };

    mockFs.readFile.
      withArgs(sinon.match(/planets\.json$/)).resolves(JSON.stringify({
        objects: [
          { name: 'Earth', size: 1 },
          { name: 'Mars', size: 0.53 },
          { name: 'Jupiter', size: 11.2 },
          { name: '', size: 1 }
        ]
      })).
      withArgs(sinon.match(/GaN2024\.json$/)).resolves(JSON.stringify([
        { Latitude: 45, Longitude: -73 },
        { Latitude: '90', Longitude: '180' },
        { Latitude: null, Longitude: 0 }
      ]));

    fakeDB = {
      connect: sinon.stub().resolves(),
      setCollection: sinon.stub().resolves(),
      createMany: sinon.stub().resolves(3),
      close: sinon.stub().resolves()
    };
  });

  it('should seed planets and light pollution correctly', async function () {
    await seed(fakeDB, mockFs);

    expect(fakeDB.connect.called).to.be.false;
    expect(fakeDB.setCollection.firstCall.calledWith('planets')).to.be.true;
    expect(fakeDB.setCollection.secondCall.calledWith('lightpollution')).to.be.true;
    expect(fakeDB.createMany.callCount).to.equal(2);
  });

  it('should skip invalid planets and light pollution entries', async function () {
    await seed(fakeDB, mockFs);

    // Check planets: only valid ones are inserted
    const planetsArg = fakeDB.createMany.firstCall.args[0];
    expect(planetsArg).to.deep.equal([
      { name: 'Earth', size: 1 },
      { name: 'Mars', size: 0.53 },
      { name: 'Jupiter', size: 11.2 }
    ]);

    // Check light pollution: only entries with valid lat/lon
    const lightArg = fakeDB.createMany.secondCall.args[0];
    expect(lightArg).to.deep.equal([
      { Latitude: 45, Longitude: -73, location: { type: 'Point', coordinates: [-73, 45] } },
      { Latitude: '90', Longitude: '180', location: { type: 'Point', coordinates: [180, 90] } }
    ]);
  });
});
