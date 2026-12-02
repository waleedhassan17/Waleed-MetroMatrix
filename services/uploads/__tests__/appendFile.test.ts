import { appendFile } from '../appendFile';

describe('appendFile', () => {
  it('hands native FormData the { uri, name, type } it streams from disk', async () => {
    const append = jest.fn();
    const form = { append } as unknown as FormData;
    const file = { uri: 'file:///data/photo.jpg', name: 'photo.jpg', type: 'image/jpeg' };
    await appendFile(form, 'profilePhoto', file);
    expect(append).toHaveBeenCalledWith('profilePhoto', file);
  });
});
