import { adjustTimeByHours, toISODate, getCurrentTimeISO } from '../utils/TimeUtils.mjs';
import { expect } from 'chai';

describe('Time Utils', () => {
  it('should add 1 hour to the current time', () => {
    const now = new Date();
    const future = adjustTimeByHours(now, 1);
    expect(future.getHours() % 24).to.equal((now.getHours() + 1) % 24);
  });


  it('should subtract 2 hours from the current time', () => {
    const now = new Date();
    const past = adjustTimeByHours(now, -2);
    expect(past.getHours()).to.equal(now.getHours() - 2);
  });

  it('should convert date to ISO format', () => {
    const date = new Date(Date.UTC(2023, 5, 21, 12, 0, 0));
    const isoDate = toISODate(date);
    expect(isoDate).to.equal('2023-06-21T12:00:00.000Z');
  });
});
