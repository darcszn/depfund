import { fetchFundingData } from '../fetcher';

const dependency = { name: 'sample', version: '1.0.0', ecosystem: 'npm' } as const;
const url = 'https://opencollective.com/sample';

afterEach(() => {
  jest.restoreAllMocks();
});

it('keeps funding links alongside null and empty entries', async () => {
  const sponsor = { type: 'individual', url: 'https://example.org/donate' };
  const funding = [null, '', sponsor, url, url];
  jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({ funding }));

  const result = await fetchFundingData(dependency);
  expect(result.funding).toEqual([sponsor, { type: 'opencollective', url }]);
  expect(result.hasFunding).toBe(true);
});

it('accepts the single URL form of npm funding', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({ funding: url }));

  const result = await fetchFundingData(dependency);
  expect(result.funding).toEqual([{ type: 'opencollective', url }]);
});

it('leaves a package with an empty funding string unfunded', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({ funding: '' }));

  const result = await fetchFundingData(dependency);
  expect(result.funding).toEqual([]);
  expect(result.hasFunding).toBe(false);
});
